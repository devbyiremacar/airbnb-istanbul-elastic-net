"""5.3 Benzerlik ve uzaklık ölçümleri. Hepsi temiz TRAIN verisinde (test'e bakılmaz)."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from scipy.spatial.distance import pdist, squareform
from scipy.stats import spearmanr
from sklearn.preprocessing import StandardScaler
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from common import *
from preprocess import engineer, train_row_filter, amenity_lists, clean_text, top_amenities, amenity_matrix
from gorsellestirme_stil import *

l = load_listings(); tr, te = split(l); tr, _ = train_row_filter(tr, True)
X = engineer(tr)
rs = np.random.RandomState(SEED)
S = tr.sample(10, random_state=SEED); XS = X.loc[S.index]
names = [f'L{i+1}' for i in range(10)]
res = {}

# ---- Veri matrisi (n x p) ----
num_cols = ['accommodates', 'bedrooms', 'beds', 'n_baths', 'review_scores_rating', 'availability_365', 'number_of_reviews', 'dist_taksim_km']
data_matrix = XS[num_cols].fillna(X[num_cols].median()).set_axis(names); data_matrix.round(2).to_csv(OUT + 'veri_matrisi.csv')

# ---- Sayısal uzaklıklar: ölçekleme öncesi / sonrası ----
sc = StandardScaler().fit(X[num_cols].fillna(X[num_cols].median()))
Z = sc.transform(data_matrix)
D = {'Öklid': squareform(pdist(Z, 'euclidean')), 'Manhattan': squareform(pdist(Z, 'cityblock')),
     'Minkowski (p=3)': squareform(pdist(Z, 'minkowski', p=3)), 'Supremum': squareform(pdist(Z, 'chebyshev'))}
D_raw = squareform(pdist(data_matrix.values, 'euclidean'))
iu = np.triu_indices(10, 1)
res['uzaklik_sira_korelasyonu_oklid_ile'] = {k: round(spearmanr(D['Öklid'][iu], v[iu])[0], 3) for k, v in D.items()}
res['olcekleme_etkisi_spearman_ham_vs_zscore_oklid'] = round(spearmanr(D_raw[iu], D['Öklid'][iu])[0], 3)
res['en_yakin_komsu_degisimi_olcekleme'] = int(sum(np.argsort(D_raw[i])[1] != np.argsort(D['Öklid'][i])[1] for i in range(10)))
for k, v in D.items():
    pd.DataFrame(v, index=names, columns=names).round(3).to_csv(OUT + f'uzaklik_{k.split()[0].lower()}.csv')

# ---- İkili veriler ----
bin_cols = ['host_is_superhost', 'host_has_profile_pic', 'host_identity_verified', 'has_reviews', 'bath_shared', 'desc_turkish', 'host_in_istanbul']
B = XS[bin_cols].values.astype(int)
vocab = top_amenities(tr, 40)
A = amenity_matrix(S, vocab).values

def binary_counts(x, y):
    q = np.sum((x == 1) & (y == 1)); r = np.sum((x == 1) & (y == 0)); s = np.sum((x == 0) & (y == 1)); t = np.sum((x == 0) & (y == 0))
    return q, r, s, t
def sym_d(x, y): q, r, s, t = binary_counts(x, y); return (r + s) / (q + r + s + t)
def asym_d(x, y): q, r, s, t = binary_counts(x, y); return (r + s) / max(q + r + s, 1)
def jacc(x, y): q, r, s, t = binary_counts(x, y); return q / max(q + r + s, 1)
def smc(x, y): q, r, s, t = binary_counts(x, y); return (q + t) / (q + r + s + t)
def hamming(x, y): return int(np.sum(x != y))
M = lambda f, Q: np.array([[f(Q[i], Q[j]) for j in range(len(Q))] for i in range(len(Q))])
BIN = {'Simetrik ikili uzaklık (t/f)': M(sym_d, B), 'Hamming (t/f)': M(hamming, B), 'Simple Matching benzerliği (amenities)': M(smc, A),
       'Jaccard benzerliği (amenities)': M(jacc, A), 'Asimetrik ikili uzaklık (amenities)': M(asym_d, A)}
res['amenities_ortalama_SMC'] = round(BIN['Simple Matching benzerliği (amenities)'][iu].mean(), 3)
res['amenities_ortalama_Jaccard'] = round(BIN['Jaccard benzerliği (amenities)'][iu].mean(), 3)
# Tüm train'de: 40 amenity'nin ortalama doluluk oranı (asimetri gerekçesi)
res['amenity_ortalama_doluluk'] = round(amenity_matrix(tr.sample(3000, random_state=SEED), vocab).values.mean(), 3)

# ---- Sıralı veri: puan seviyesi ve kapasite seviyesi ----
lvl = pd.cut(XS['review_scores_rating'].fillna(0), [-1, 0, 4.5, 4.8, 4.95, 5], labels=False)  # 0=yorumsuz ... 4=mükemmel
cap = pd.cut(XS['accommodates'], [0, 2, 4, 6, 100], labels=False)
O = np.c_[lvl / 4, cap / 3]   # z = (r-1)/(M-1)
D_ord = squareform(pdist(O, 'cityblock')) / 2

# ---- Kosinüs: açıklama metni TF-IDF (fit sadece train) ----
tf = TfidfVectorizer(max_features=5000, min_df=3, sublinear_tf=True).fit(clean_text(tr['description']))
C = cosine_similarity(tf.transform(clean_text(S['description'])))

# ---- Gower: karma tür ----
def gower(df, num, cat, binc, ranges):
    n = len(df); G = np.zeros((n, n)); W = np.zeros((n, n))
    for c in num:
        v = df[c].values.astype(float)
        d = np.abs(v[:, None] - v[None, :]) / ranges[c]; w = ~np.isnan(d)
        G += np.nan_to_num(d); W += w
    for c in cat + binc:
        v = np.asarray(df[c].astype(object)); d = (v[:, None] != v[None, :]).astype(float); G += d; W += 1
    return G / W
gcols_num = ['accommodates', 'bedrooms', 'n_baths', 'review_scores_rating', 'dist_taksim_km', 'availability_365']
ranges = {c: X[c].max() - X[c].min() for c in gcols_num}
Gw = gower(XS, gcols_num, ['room_type', 'neighbourhood', 'property_type'], ['host_is_superhost', 'bath_shared'], ranges)

# ---- Isı haritaları ----
panels = list(D.items()) + list(BIN.items()) + [('Sıralı veri uzaklığı (puan + kapasite seviyesi)', D_ord), ('Kosinüs benzerliği (açıklama TF-IDF)', C), ('Gower uzaklığı (karma tür)', Gw)]
fig, axs = plt.subplots(3, 4, figsize=(20, 15))
for a, (t, m) in zip(axs.flat, panels):
    sim = 'benzerli' in t
    im = a.imshow(m, cmap=SEQ if not sim else SEQ, vmin=0); a.grid(False)
    a.set_xticks(range(10)); a.set_xticklabels(names, fontsize=8); a.set_yticks(range(10)); a.set_yticklabels(names, fontsize=8)
    a.set_title(t, fontsize=10); plt.colorbar(im, ax=a, fraction=.045)
for a in axs.flat[len(panels):]: a.axis('off')
fig.suptitle('Aynı 10 ilan için 12 farklı benzerlik / uzaklık matrisi (koyu = büyük değer)', fontweight='bold', fontsize=14)
plt.savefig(OUT + 'fig/25_benzerlik_matrisleri.png'); plt.close()

# ---- Uygulama 1: benzerlikle yakın-tekrar (near-duplicate) tespiti, nesne tanımlama ----
d = clean_text(tr['description']); ok = d.str.len() > 50
T = tf.transform(d[ok]); hosts = tr.loc[ok, 'host_id'].values
from sklearn.neighbors import NearestNeighbors
nn = NearestNeighbors(n_neighbors=2, metric='cosine').fit(T)
dist, idx = nn.kneighbors(T)
sim1 = 1 - dist[:, 1]
same_host = hosts == hosts[idx[:, 1]]
res['near_dup_aciklama_cos>0.95'] = int((sim1 > .95).sum())
res['near_dup_ayni_host_orani'] = round(float(same_host[sim1 > .95].mean()), 3)
fig, ax = plt.subplots(figsize=(9, 4))
ax.hist(sim1, bins=60, color=BLUE, edgecolor='white'); ax.axvline(.95, color=RED, lw=1.5, ls='--')
ax.set(title='Her ilanın en benzer komşusuna kosinüs benzerliği (açıklama TF-IDF)\nKırmızı çizginin sağı: yakın-tekrar adayları', xlabel='Kosinüs benzerliği', ylabel='İlan')
plt.savefig(OUT + 'fig/26_near_duplicate.png'); plt.close()

# ---- Uygulama 2: uzaklık tabanlı aykırı (k-NN ortalama uzaklık) ----
Zall = sc.transform(X[num_cols].fillna(X[num_cols].median()))
kd, _ = NearestNeighbors(n_neighbors=6).fit(Zall).kneighbors(Zall)
score = kd[:, 1:].mean(axis=1)
res['knn_uzaklik_aykiri_ust_%1_esik'] = round(float(np.quantile(score, .99)), 3)
print(json.dumps(res, indent=1, ensure_ascii=False))
json.dump(res, open(OUT + 'benzerlik_ozet.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
