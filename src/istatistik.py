"""5.1 Verinin tanınması ve istatistiksel analiz (ham veri, sadece price sayıya çevrildi)."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd
from scipy import stats
from common import *

l = load_listings()
l['price_num'] = parse_price(l['price'])

# 1) Veri türleri tablosu
def attr_type(c, s):
    if c in ('id', 'host_id', 'scrape_id', 'host_profile_id') or 'url' in c: return 'Nominal (ID/URL)'
    if s.isna().all(): return 'Tamamen boş'
    v = set(s.dropna().astype(str).unique())
    if v <= {'t', 'f'}: return 'İkili (asimetrik/simetrik)'
    if c in ('amenities',): return 'Küme (liste)'
    if c in ('description', 'host_about', 'name'): return 'Metin'
    if 'review' in c and s.dtype == object or c in ('first_review', 'last_review', 'last_scraped', 'calendar_last_scraped', 'price_quote_checkin_date', 'price_quote_checkout_date'): return 'Tarih (aralık)'
    if c.startswith('review_scores'): return 'Sayısal (aralık, 0-5 sıralı ölçek)'
    if pd.api.types.is_numeric_dtype(s): return 'Sayısal (oran)'
    return 'Nominal (kategorik)'
types = pd.DataFrame({'sutun': l.columns[:-1], 'tur': [attr_type(c, l[c]) for c in l.columns[:-1]],
                      'eksik_%': (l.iloc[:, :-1].isna().mean() * 100).round(1).values})
types.to_csv(OUT + 'veri_turleri.csv', index=False)

# 2) Merkezi eğilim ve dağılım ölçüleri
cols = ['price_num', 'accommodates', 'bedrooms', 'beds', 'minimum_nights', 'number_of_reviews',
        'availability_365', 'review_scores_rating', 'calculated_host_listings_count']
rows = []
for c in cols:
    x = l[c].dropna().astype(float)
    q1, q2, q3 = x.quantile([.25, .5, .75])
    rows.append(dict(ozellik=c, n=len(x), ortalama=x.mean(), kirpilmis_ort_5=stats.trim_mean(x, 0.05), medyan=q2,
                     mod=x.mode().iloc[0], varyans=x.var(), std=x.std(), MAD=(x - x.mean()).abs().mean(),
                     min=x.min(), Q1=q1, Q3=q3, max=x.max(), IQR=q3 - q1, carpiklik=stats.skew(x), basiklik=stats.kurtosis(x)))
desc = pd.DataFrame(rows).round(2); desc.to_csv(OUT + 'tanimlayici_istatistik.csv', index=False)

# Ağırlıklı ortalama: yorum sayısına göre ağırlıklı fiyat (çok yorum alan ilanlar daha temsilî)
m = l['price_num'].notna() & (l['number_of_reviews'] > 0)
w_mean = np.average(l.loc[m, 'price_num'], weights=l.loc[m, 'number_of_reviews'])

# 3) Normallik: ham fiyat vs log fiyat
p = l['price_num'].dropna()
norm = {'ham_fiyat': dict(carpiklik=stats.skew(p), dagostino_p=stats.normaltest(p).pvalue),
        'log_fiyat': dict(carpiklik=stats.skew(np.log1p(p)), dagostino_p=stats.normaltest(np.log1p(p)).pvalue)}

# 4) Kovaryans ve korelasyon matrisleri
num = l[cols].astype(float)
num.cov().round(2).to_csv(OUT + 'kovaryans_matrisi.csv')
corr = num.corr(); corr.round(3).to_csv(OUT + 'korelasyon_matrisi.csv')
corr_s = num.corr(method='spearman')

# 5) Ki-kare ve Cramér's V (kategorik ilişkiler)
def cramers_v(a, b):
    t = pd.crosstab(a, b); chi2, pv, dof, _ = stats.chi2_contingency(t)
    n = t.values.sum(); r, k = t.shape
    return chi2, pv, dof, np.sqrt(chi2 / (n * (min(r, k) - 1)))
pairs = [('room_type', 'neighbourhood_cleansed'), ('room_type', 'host_is_superhost'),
         ('host_is_superhost', 'host_identity_verified'), ('license_missing', 'room_type'),
         ('price_band', 'room_type'), ('price_band', 'neighbourhood_cleansed')]
l['license_missing'] = l['license'].isna()
l['price_band'] = pd.qcut(l['price_num'], 4, labels=['ucuz', 'orta-alt', 'orta-ust', 'pahali'])
chi = []
for a, b in pairs:
    s = l[[a, b]].dropna(); c2, pv, dof, v = cramers_v(s[a], s[b])
    chi.append(dict(degisken_1=a, degisken_2=b, chi2=round(c2, 1), sd=dof, p=pv, cramers_v=round(v, 3)))
chi = pd.DataFrame(chi); chi.to_csv(OUT + 'ki_kare_cramers_v.csv', index=False)

res = dict(agirlikli_ortalama_fiyat=w_mean, normallik=norm,
           en_yuksek_korelasyonlar=corr.where(np.triu(np.ones(corr.shape, bool), 1)).stack().abs().sort_values(ascending=False).head(6).round(3).pipe(lambda s: {f'{a} ~ {b}': v for (a, b), v in s.items()}),
           fiyat_pearson_vs_spearman={c: (round(corr.loc['price_num', c], 3), round(corr_s.loc['price_num', c], 3)) for c in cols[1:]})
json.dump(res, open(OUT + 'istatistik_ozet.json', 'w', encoding='utf-8'), indent=1, default=str)
print(types.tur.value_counts().to_string()); print(desc.to_string()); print(json.dumps(res, indent=1, default=str)); print(chi.to_string())
