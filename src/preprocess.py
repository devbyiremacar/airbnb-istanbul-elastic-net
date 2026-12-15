"""Deney II ön işleme adımları.

İki tür işlem var:
  A) Satır bazlı, veriden bir şey ÖĞRENMEYEN işlemler (parse, regex, kural tabanlı düzeltme).
     Bunlar train ve teste aynı şekilde uygulanabilir, sızıntı oluşturmaz.
  B) Veriden öğrenilen işlemler (imputation, ölçekleme, nadir kategori, en sık amenities, aykırı sınırları).
     Bunlar YALNIZCA train üzerinde fit edilir (rubrik 6.3).
Test satırları hiçbir zaman silinmez: satır silme (tekrar, aykırı) sadece train'e uygulanır.
"""
import json, re
import numpy as np, pandas as pd
from collections import Counter
from common import DATA, LEAKAGE

SNAPSHOT = pd.Timestamp('2026-09-25')

# --- Kavram hiyerarşisi: ilçe -> yaka -> İstanbul (rubrik 5.7) ---
ANADOLU = {'Adalar', 'Atasehir', 'Beykoz', 'Cekmekoy', 'Kadikoy', 'Kartal', 'Maltepe', 'Pendik',
           'Sancaktepe', 'Sile', 'Sultanbeyli', 'Tuzla', 'Umraniye', 'Uskudar'}
# Merkez noktaları (özellik üretme: uzaklık)
TAKSIM = (41.0369, 28.9850)
SULTANAHMET = (41.0054, 28.9768)

# Gereksiz (irrelevant) sütunlar: URL, ID, sabit ve %100 boş sütunlar
IRRELEVANT = ['listing_url', 'scrape_id', 'last_scraped', 'source', 'picture_url', 'host_id', 'host_url',
              'host_profile_id', 'host_profile_url', 'host_name', 'host_picture_url', 'calendar_last_scraped',
              'has_availability', 'name']


def empty_columns(df):
    return [c for c in df.columns if df[c].isna().all()]


# ---------------- A) Satır bazlı temizleme ve özellik üretme ----------------
def haversine(lat, lon, p):
    lat1, lon1, lat2, lon2 = map(np.radians, [lat, lon, p[0], p[1]])
    a = np.sin((lat2 - lat1) / 2) ** 2 + np.cos(lat1) * np.cos(lat2) * np.sin((lon2 - lon1) / 2) ** 2
    return 6371 * 2 * np.arcsin(np.sqrt(a))


def parse_bathrooms(s):
    """'1.5 shared baths' -> (1.5, 1);  'Half-bath' -> (0.5, 0);  'Shared half-bath' -> (0.5, 1)"""
    s = s.fillna('').str.lower()
    n = s.str.extract(r'(\d+(?:\.\d+)?)')[0].astype(float)
    n = n.where(~s.str.contains('half'), 0.5)
    n = n.where(s != '', np.nan)
    shared = s.str.contains('shared').astype(int)
    return n, shared


def normalize_amenity(a):
    """Gürültü/tutarsızlık: 'Fast wifi – 56 Mbps' -> 'wifi', 'Samsung 55\" HDTV with Netflix' -> 'tv'."""
    a = a.lower().strip()
    rules = [(r'wifi', 'wifi'), (r'\btv\b|hdtv', 'tv'), (r'refrigerator|fridge', 'refrigerator'),
             (r'shampoo', 'shampoo'), (r'conditioner', 'conditioner'), (r'body soap', 'body soap'),
             (r'sound system|bluetooth speaker', 'sound system'), (r'oven', 'oven'), (r'stove', 'stove'),
             (r'pool', 'pool'), (r'hot tub', 'hot tub'), (r'parking', 'parking'), (r'gym', 'gym'),
             (r'coffee', 'coffee'), (r'washer', 'washer'), (r'dryer', 'dryer'), (r'view', 'view'),
             (r'air conditioning|ac - ', 'air conditioning'), (r'heating', 'heating'), (r'crib', 'crib'),
             (r'clothing storage', 'clothing storage'), (r'game console', 'game console')]
    for pat, rep in rules:
        if re.search(pat, a):
            return rep
    return a


def amenity_lists(df):
    return df['amenities'].fillna('[]').apply(lambda x: sorted({normalize_amenity(a) for a in json.loads(x)}))


def clean_text(s):
    """HTML etiketi, emoji ve fazla boşluk temizleme (gürültü giderme)."""
    s = s.fillna('').str.replace(r'<[^>]+>', ' ', regex=True)
    s = s.str.replace('[\U0001F000-\U0001FAFF☀-➿]', ' ', regex=True)
    return s.str.replace(r'\s+', ' ', regex=True).str.strip()


def standardize_location(s):
    """'İstanbul, Türkiye' / 'Istanbul, Turkey' ... -> tutarlı hale getirme."""
    s = s.fillna('').str.lower().str.replace('ı', 'i').str.replace('i̇', 'i').str.replace('türkiye', 'turkey')
    return pd.DataFrame({'host_in_istanbul': s.str.contains('istanbul').astype(int),
                         'host_in_turkey': s.str.contains('turkey').astype(int),
                         'host_location_missing': (s == '').astype(int)})


def license_category(s):
    s = s.fillna('MISSING')
    cat = np.where(s == 'MISSING', 'missing',
          np.where(s.str.contains('exempt', case=False), 'exempt',
          np.where(s.str.contains('non-real', case=False), 'non_real_estate',
          np.where(s.str.strip() == '12-3456', 'fake_placeholder', 'has_number'))))
    return pd.Series(cat, index=s.index)


def reviews_features():
    """Veri bütünleştirme: reviews.csv.gz -> ilan başına özet (aggregation). Sadece snapshot öncesi yorumlar."""
    r = pd.read_csv(DATA + 'reviews.csv.gz', usecols=['listing_id', 'reviewer_id', 'date', 'comments'])
    r = r[pd.to_datetime(r['date']) <= SNAPSHOT]
    r = r.drop_duplicates(['listing_id', 'reviewer_id', 'comments'])          # tekrar yorumlar
    txt = clean_text(r['comments'])
    r = r.assign(len=txt.str.len(), tr=txt.str.contains('[çğışöüÇĞİŞÖÜ]').astype(int),
                 recent=(SNAPSHOT - pd.to_datetime(r['date'])).dt.days <= 365)
    g = r.groupby('listing_id')
    return pd.DataFrame({'rev_avg_len': g['len'].mean(), 'rev_tr_ratio': g['tr'].mean(),
                         'rev_unique_reviewers': g['reviewer_id'].nunique(),
                         'rev_recent_share': g['recent'].mean()})


def calendar_features():
    """Veri bütünleştirme: calendar.csv.gz -> ilan başına özet. min>max tutarsızlığı düzeltilir."""
    c = pd.read_csv(DATA + 'calendar.csv.gz')
    bad = c['minimum_nights'] > c['maximum_nights']
    c.loc[bad, ['minimum_nights', 'maximum_nights']] = c.loc[bad, ['maximum_nights', 'minimum_nights']].values
    c['avail'] = (c['available'] == 't').astype(int)
    c['month'] = c['date'].str[5:7].astype(int)
    c['summer'] = c['month'].isin([6, 7, 8])
    g = c.groupby('listing_id')
    out = pd.DataFrame({'cal_avail_ratio': g['avail'].mean(),
                        'cal_summer_avail': c[c['summer']].groupby('listing_id')['avail'].mean(),
                        'cal_min_nights_median': g['minimum_nights'].median(),
                        'cal_inconsistent_days': bad.groupby(c['listing_id']).sum()})
    return out


def engineer(df, rev=None, cal=None):
    """Satır bazlı (öğrenmeyen) dönüşümler. Hem train hem teste uygulanır."""
    df = df.copy()
    out = pd.DataFrame(index=df.index)
    num_keep = ['latitude', 'longitude', 'accommodates', 'bedrooms', 'beds', 'minimum_nights', 'maximum_nights',
                'availability_30', 'availability_90', 'availability_365', 'number_of_reviews', 'number_of_reviews_ltm',
                'number_of_reviews_l30d', 'estimated_occupancy_l365d', 'reviews_per_month',
                'review_scores_rating', 'review_scores_accuracy', 'review_scores_cleanliness', 'review_scores_checkin',
                'review_scores_communication', 'review_scores_location', 'review_scores_value',
                'calculated_host_listings_count', 'calculated_host_listings_count_entire_homes',
                'calculated_host_listings_count_private_rooms', 'host_listings_count']
    for c in num_keep:
        out[c] = df[c].astype(float)
    # Hatalı girişlerin düzeltilmesi (kural tabanlı)
    out.loc[out['bedrooms'] > out['accommodates'], 'bedrooms'] = np.nan      # imkânsız -> eksik, sonra impute
    out.loc[out['beds'] > 3 * out['accommodates'], 'beds'] = np.nan
    out['minimum_nights'] = out['minimum_nights'].clip(upper=365)             # 1000 gece -> 365 (Airbnb pratik üst sınır)
    out['maximum_nights'] = out['maximum_nights'].clip(upper=1125)            # Airbnb sistem üst sınırı 1125
    # Tarih dönüşümleri ve türetilmiş özellikler
    out['host_tenure_months'] = df['hosts_time_as_host_years'] * 12 + df['hosts_time_as_host_months']
    out['days_since_first_review'] = (SNAPSHOT - pd.to_datetime(df['first_review'])).dt.days
    out['days_since_last_review'] = (SNAPSHOT - pd.to_datetime(df['last_review'])).dt.days
    out['has_reviews'] = df['first_review'].notna().astype(int)
    # Metinden özellik çıkarımı
    out['n_baths'], out['bath_shared'] = parse_bathrooms(df['bathrooms_text'])
    desc = clean_text(df['description'])
    out['desc_len'] = desc.str.len()
    out['desc_turkish'] = desc.str.contains('[çğışöüÇĞİŞÖÜ]').astype(int)
    out['host_about_len'] = clean_text(df['host_about']).str.len()
    # İkili (t/f) dönüşüm
    for c in ['host_is_superhost', 'host_has_profile_pic', 'host_identity_verified']:
        out[c] = (df[c] == 't').astype(int)
    out = out.join(standardize_location(df['host_location']))
    # Konum özellikleri
    out['dist_taksim_km'] = haversine(df['latitude'], df['longitude'], TAKSIM)
    out['dist_sultanahmet_km'] = haversine(df['latitude'], df['longitude'], SULTANAHMET)
    # Kategorikler
    out['room_type'] = df['room_type']
    out['property_type'] = df['property_type']
    out['neighbourhood'] = df['neighbourhood_cleansed']
    out['yaka'] = np.where(df['neighbourhood_cleansed'].isin(ANADOLU), 'Anadolu', 'Avrupa')
    out['license_cat'] = license_category(df['license'])
    out['amenity_count'] = amenity_lists(df).str.len()
    # Bütünleştirme (join on id)
    if rev is not None:
        out = out.join(df[['id']].join(rev, on='id').drop(columns='id'))
    if cal is not None:
        out = out.join(df[['id']].join(cal, on='id').drop(columns='id'))
    return out


# ---------------- B) Train üzerinde öğrenilen işlemler ----------------
def top_amenities(train_df, k=60):
    """En sık k amenity SADECE train'den seçilir (multi-hot encoding sözlüğü)."""
    cnt = Counter(a for lst in amenity_lists(train_df) for a in lst)
    return [a for a, _ in cnt.most_common(k)]


def amenity_matrix(df, vocab):
    lists = amenity_lists(df)
    return pd.DataFrame({f'am_{a}': lists.apply(lambda x, a=a: int(a in x)) for a in vocab}, index=df.index)


def train_row_filter(tr, log_target):
    """Train'den tekrar ve aykırı kayıtları siler. Test'e UYGULANMAZ. Rapor için sayıları döndürür."""
    rep = {'train_start': len(tr)}
    tr = tr.drop_duplicates(subset=[c for c in tr.columns if c not in ('id', 'listing_url')])
    rep['exact_dup_removed'] = rep['train_start'] - len(tr)
    n = len(tr)
    tr = tr.drop_duplicates(subset=['host_id', 'name', 'latitude', 'longitude', 'target'])
    rep['near_dup_removed'] = n - len(tr)
    # IQR (log fiyat üzerinde, çünkü fiyat aşırı sağa çarpık)
    y = np.log1p(tr['target'])
    q1, q3 = y.quantile([.25, .75]); iqr = q3 - q1
    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    mask = y.between(lo, hi)
    rep['outlier_removed'] = int((~mask).sum()); rep['iqr_bounds_TL'] = (float(np.expm1(lo)), float(np.expm1(hi)))
    tr = tr[mask]
    rep['train_end'] = len(tr)
    return tr, rep
