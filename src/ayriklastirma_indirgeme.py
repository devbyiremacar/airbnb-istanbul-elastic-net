"""5.7 Ayrıklaştırma/düzleştirme ve 5.8 Veri indirgeme (örnekleme, küp, sıkıştırma). Train verisi üzerinde."""
import sys, json, os, io, gzip, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd
from scipy import stats
from sklearn.tree import DecisionTreeRegressor
from sklearn.cluster import KMeans
from common import *
from preprocess import engineer, train_row_filter, ANADOLU
from gorsellestirme_stil import *

l = load_listings(); tr, te = split(l); tr, _ = train_row_filter(tr, True)
X = engineer(tr); y = np.log1p(tr['target'])
res = {}

# ================= 5.7 AYRIKLAŞTIRMA =================
x = X['accommodates'].astype(float)
ew = pd.cut(x, 5); ef = pd.qcut(x.rank(method='first'), 5)
res['equal_width_kutu_sayilari'] = ew.value_counts(sort=False).astype(int).tolist()
res['equal_freq_kutu_sayilari'] = ef.value_counts(sort=False).astype(int).tolist()

# Smoothing by bin means / median / boundaries (Han & Kamber örneği gibi, review_scores_rating üzerinde)
s = X['review_scores_rating'].dropna().sort_values().head(12000).sample(12, random_state=SEED).sort_values().values
bins = np.array_split(s, 4)
sm = pd.DataFrame({'orijinal': s, 'kutu': np.repeat(range(4), [len(b) for b in bins]),
                   'bin_mean': np.concatenate([np.full(len(b), b.mean()) for b in bins]),
                   'bin_median': np.concatenate([np.full(len(b), np.median(b)) for b in bins]),
                   'bin_boundary': np.concatenate([[b[0] if v - b[0] <= b[-1] - v else b[-1] for v in b] for b in bins])}).round(3)
sm.to_csv(OUT + 'smoothing_ornek.csv', index=False)

# Karar ağacı tabanlı ayrıklaştırma (hedefe göre en iyi kesim noktaları) - sadece train
dt = DecisionTreeRegressor(max_leaf_nodes=5, min_samples_leaf=500, random_state=SEED).fit(X[['dist_taksim_km']], y)
cuts = sorted(t for t in dt.tree_.threshold if t != -2)
res['karar_agaci_kesimleri_taksim_km'] = [round(c, 2) for c in cuts]
# Kümeleme tabanlı ayrıklaştırma (k-means, 1 boyut)
km = KMeans(5, random_state=SEED, n_init=10).fit(X[['dist_taksim_km']])
res['kmeans_merkezleri_taksim_km'] = sorted(np.round(km.cluster_centers_.ravel(), 2).tolist())

# ChiMerge (accommodates aralıklarını room_type'a göre birleştirme)
def chimerge(xv, cls, max_int=4):
    vals = np.sort(np.unique(xv)); ints = [[v] for v in vals]
    ct = pd.crosstab(xv, cls)
    while len(ints) > max_int:
        chis = []
        for i in range(len(ints) - 1):
            a = ct.loc[ints[i]].sum(); b = ct.loc[ints[i + 1]].sum(); t = np.vstack([a, b]) + 1e-9
            chis.append(stats.chi2_contingency(t, correction=False)[0])
        i = int(np.argmin(chis)); ints[i] = ints[i] + ints.pop(i + 1)
    return [(int(min(i)), int(max(i))) for i in ints]
res['chimerge_accommodates_aralik'] = chimerge(X['accommodates'].astype(int).values, X['room_type'].values)

# Kavram hiyerarşisi: ilçe -> yaka -> İstanbul ; tarih: gün -> ay -> mevsim
res['kavram_hiyerarsisi'] = {'Avrupa': int((X['yaka'] == 'Avrupa').sum()), 'Anadolu': int((X['yaka'] == 'Anadolu').sum())}

fig, ax = plt.subplots(1, 2, figsize=(12, 4))
for a, b, t, c in [(ax[0], ew, 'Equal-width (5 kutu)', BLUE), (ax[1], ef, 'Equal-frequency (5 kutu)', ORANGE)]:
    vc = b.value_counts(sort=False); a.bar(range(len(vc)), vc.values, color=c, width=.65)
    a.set_xticks(range(len(vc))); a.set_xticklabels([str(i) for i in vc.index], rotation=20, fontsize=8)
    a.set(title=f'{t}: accommodates', ylabel='İlan')
plt.savefig(OUT + 'fig/27_binning.png'); plt.close()

# ================= 5.8 VERİ İNDİRGEME =================
r = pd.read_csv(DATA + 'reviews.csv.gz', usecols=['listing_id', 'date', 'comments'])
r['len'] = r['comments'].fillna('').str.len()
r = r.merge(l[['id', 'neighbourhood_cleansed']], left_on='listing_id', right_on='id')
N = len(r); n = 20000
pop = r['len']
samples = {
    'SRSWOR': r.sample(n, replace=False, random_state=SEED),
    'SRSWR': r.sample(n, replace=True, random_state=SEED),
    'Stratified (ilçe)': r.groupby('neighbourhood_cleansed').sample(frac=n / N, random_state=SEED),
    'Cluster (ilan = küme)': r[r['listing_id'].isin(pd.Series(r['listing_id'].unique()).sample(frac=n / N, random_state=SEED))],
}
rows = []
for k, s_ in samples.items():
    rows.append(dict(yontem=k, satir=len(s_), indirgeme_orani=round(1 - len(s_) / N, 4),
                     ort_uzunluk=round(s_['len'].mean(), 1), pop_ort=round(pop.mean(), 1),
                     KS_istatistigi=round(stats.ks_2samp(s_['len'], pop).statistic, 4),
                     ilce_dagilim_TVD=round(0.5 * (s_['neighbourhood_cleansed'].value_counts(normalize=True)
                                                    .sub(r['neighbourhood_cleansed'].value_counts(normalize=True), fill_value=0).abs().sum()), 4),
                     tekrarlanan_satir=int(s_.index.duplicated().sum())))
samp = pd.DataFrame(rows); samp.to_csv(OUT + 'orneklem_karsilastirma.csv', index=False)

# Data cube: ilçe x oda tipi x mevsim ; roll-up ve drill-down
cube = tr.assign(yaka=np.where(tr['neighbourhood_cleansed'].isin(ANADOLU), 'Anadolu', 'Avrupa')) \
    .groupby(['yaka', 'neighbourhood_cleansed', 'room_type'])['target'].agg(['size', 'median'])
rollup = cube.groupby(level=['yaka', 'room_type'])['size'].sum().unstack()
cube.to_csv(OUT + 'data_cube.csv'); rollup.to_csv(OUT + 'rollup_yaka_oda.csv')
res['data_cube_hucre'] = len(cube); res['rollup_hucre'] = int(rollup.size)

# Sıkıştırma: lossless (gzip, parquet yoksa pickle) ve lossy (float32)
num = X.select_dtypes('number')
b_csv = len(num.to_csv(index=False).encode()); b_gz = len(gzip.compress(num.to_csv(index=False).encode()))
f32 = num.astype('float32'); b64, b32 = num.astype('float64').memory_usage().sum(), f32.memory_usage().sum()
loss = float(np.nanmax(np.abs(num.astype('float64').values - f32.astype('float64').values)))
res['sikistirma'] = dict(csv_MB=round(b_csv / 1e6, 2), gzip_MB=round(b_gz / 1e6, 2), gzip_oran=round(1 - b_gz / b_csv, 3),
                         float64_MB=round(b64 / 1e6, 2), float32_MB=round(b32 / 1e6, 2), float32_max_hata=loss)
# Ham dosya boyutları
res['dosya_boyutlari_MB'] = {f: round(os.path.getsize(DATA + f) / 1e6, 1) for f in os.listdir(DATA)}
# Calendar indirgeme: 9.9M satır -> ilan başına 4 özet
res['calendar_aggregation'] = dict(once_satir=9939684, sonra_satir=27232, oran=round(1 - 27232 / 9939684, 4))
res['reviews_aggregation'] = dict(once_satir=N, sonra_satir=int(r['listing_id'].nunique()), oran=round(1 - r['listing_id'].nunique() / N, 4))

fig, ax = plt.subplots(1, 2, figsize=(13, 4))
b = ax[0].bar(samp['yontem'], samp['KS_istatistigi'], color=BLUE, width=.6); ax[0].bar_label(b, fmt='%.4f', padding=2)
ax[0].set(title='Örneklem ile tüm veri arasındaki fark (KS, düşük = iyi)\nYorum uzunluğu dağılımı'); ax[0].tick_params(axis='x', rotation=15)
b = ax[1].bar(samp['yontem'], samp['ilce_dagilim_TVD'], color=ORANGE, width=.6); ax[1].bar_label(b, fmt='%.4f', padding=2)
ax[1].set(title='İlçe dağılımı sapması (TVD, düşük = iyi)'); ax[1].tick_params(axis='x', rotation=15)
plt.savefig(OUT + 'fig/28_ornekleme.png'); plt.close()

print(json.dumps(res, indent=1, ensure_ascii=False, default=str)); print(samp.to_string()); print(sm.to_string())
json.dump(res, open(OUT + 'ayriklastirma_indirgeme_ozet.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False, default=str)
