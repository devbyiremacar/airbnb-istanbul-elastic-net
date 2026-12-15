"""Ek görselleştirmeler: star glyph (icon-based), dimensional stacking, PCA önce/sonra (geometric projection),
Elastic Net katsayıları (Deney I / II), kovaryans, beş sayı özeti, ölçeklemenin uzaklığa etkisi, özellik sayısı değişimi."""
import os, sys, json, pickle
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd
from scipy.spatial.distance import pdist, squareform
from sklearn.decomposition import PCA
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
import warnings; warnings.filterwarnings('ignore')
from common import *
from preprocess import *
from gorsellestirme_stil import *
from deney2 import prepare, build_pipeline

FIG = OUT + 'fig/'
save = lambda n: (plt.savefig(FIG + n + '.png'), plt.close('all'))
l = load_listings(); l['price_num'] = parse_price(l['price'])
tr, te = split(l)
res = {}

# ---------- 29. Icon-based: star glyph (ilçe başına bir yıldız) ----------
tr_c, _ = train_row_filter(tr, True)
X = engineer(tr_c)
cols = ['accommodates', 'bedrooms', 'n_baths', 'review_scores_rating', 'availability_365', 'amenity_count', 'dist_taksim_km']
lab = ['kapasite', 'yatak odası', 'banyo', 'puan', 'müsaitlik', 'olanak', 'Taksim\'e uzaklık']
g = X[cols].assign(n=X['neighbourhood'], fiyat=tr_c['target']).groupby('n')
agg = g[cols].median().assign(fiyat=g['fiyat'].median(), adet=g.size())
top = agg.sort_values('adet', ascending=False).head(12)
Z = (top[cols] - agg[cols].min()) / (agg[cols].max() - agg[cols].min())
ang = np.linspace(0, 2 * np.pi, len(cols), endpoint=False)
fig, axs = plt.subplots(3, 4, figsize=(15, 11), subplot_kw=dict(polar=True))
norm = matplotlib.colors.Normalize(top['fiyat'].min(), top['fiyat'].max())
for a, (n, row) in zip(axs.flat, Z.iterrows()):
    v = np.r_[row.values, row.values[0]]; t = np.r_[ang, ang[0]]
    c = SEQ(0.35 + 0.65 * norm(top.loc[n, 'fiyat']))
    a.fill(t, v, color=c, alpha=.55); a.plot(t, v, color=c, lw=2)
    a.set_xticks(ang); a.set_xticklabels(lab, fontsize=7, color=TXT2); a.set_yticklabels([]); a.set_ylim(0, 1)
    a.set_title(f"{n}\nmedyan {top.loc[n, 'fiyat']:,.0f} TL", fontsize=10, pad=12)
fig.suptitle('Icon-based görselleştirme (star glyph): en çok ilanı olan 12 ilçenin medyan profili\nRenk koyulaştıkça medyan fiyat artıyor', fontweight='bold')
save('29_star_glyph')

# ---------- 30. Dimensional stacking ----------
d = X[['room_type', 'yaka']].assign(cap=pd.cut(X['accommodates'], [0, 2, 4, 6, 100], labels=['1-2', '3-4', '5-6', '7+']),
                                   puan=pd.cut(X['review_scores_rating'].fillna(-1), [-2, 0, 4.7, 4.9, 5.1], labels=['yorumsuz', '<4,7', '4,7-4,9', '≥4,9']),
                                   y=tr_c['target'])
d = d[d['room_type'].isin(['Entire home/apt', 'Private room'])]
outer_r, outer_c = ['Entire home/apt', 'Private room'], ['Avrupa', 'Anadolu']
inner_r, inner_c = ['1-2', '3-4', '5-6', '7+'], ['yorumsuz', '<4,7', '4,7-4,9', '≥4,9']
M = np.full((8, 8), np.nan)
for i, R in enumerate(outer_r):
    for j, Cc in enumerate(outer_c):
        sub = d[(d.room_type == R) & (d.yaka == Cc)]
        p = sub.groupby(['cap', 'puan'], observed=False)['y'].median().unstack().reindex(index=inner_r, columns=inner_c)
        M[i * 4:(i + 1) * 4, j * 4:(j + 1) * 4] = p.values
fig, ax = plt.subplots(figsize=(11, 9))
im = ax.imshow(M, cmap=SEQ); ax.grid(False)
ax.axhline(3.5, color='white', lw=5); ax.axvline(3.5, color='white', lw=5)
ax.set_xticks(range(8)); ax.set_xticklabels(inner_c * 2, rotation=30); ax.set_yticks(range(8)); ax.set_yticklabels(inner_r * 2)
for k, t in enumerate(outer_c): ax.text(1.5 + 4 * k, -0.75, f'Yaka: {t}', ha='center', fontweight='bold', color=TXT)
for k, t in enumerate(outer_r): ax.text(-1.7, 1.5 + 4 * k, t, va='center', ha='right', fontweight='bold', color=TXT, rotation=90)
for (r, c), v in np.ndenumerate(M):
    if not np.isnan(v): ax.text(c, r, f'{v/1000:.1f}k', ha='center', va='center', fontsize=8, color='white' if v > np.nanpercentile(M, 60) else TXT)
plt.colorbar(im, fraction=.04, label='Medyan fiyat (TL)')
ax.set_xlabel('İç sütun: yorum puanı'); ax.set_ylabel('İç satır: kapasite (kişi)', labelpad=30)
ax.set_title('Dimensional stacking: 4 boyut tek ızgarada\nDış: oda tipi × yaka · İç: kapasite × puan · Renk: medyan fiyat', pad=40)
save('30_dimensional_stacking')

# ---------- 31. Geometric projection: PCA önce / sonra ----------
raw_num = [c for c in l.select_dtypes('number').columns if c not in LEAKAGE + ['target', 'price_num']]
A = SimpleImputer(strategy='constant', fill_value=0, keep_empty_features=True).fit(tr[raw_num]).transform(tr[raw_num])
pca_raw = PCA(2).fit(A); P0 = pca_raw.transform(A)
tr2, te2, Xtr, Xte, num_cols, rep = prepare()
pipe = build_pipeline(num_cols); pipe.fit(Xtr, tr2['target'])
B = pipe[:-1].transform(Xtr)
pca_all = PCA().fit(B); P1 = pca_all.transform(B)[:, :2]
res['pca_once_PC1_PC2_varyans'] = pca_raw.explained_variance_ratio_.round(4).tolist()
res['pca_sonra_PC1_PC2_varyans'] = pca_all.explained_variance_ratio_[:2].round(4).tolist()
res['pca_sonra_95_icin_bilesen'] = int(np.searchsorted(np.cumsum(pca_all.explained_variance_ratio_), .95) + 1)
res['pca_once_PC1_en_buyuk_yuk'] = raw_num[int(np.argmax(np.abs(pca_raw.components_[0])))]
fig, ax = plt.subplots(1, 3, figsize=(17, 5))
s = np.random.RandomState(SEED).choice(len(P0), 5000, replace=False)
ax[0].scatter(P0[s, 0], P0[s, 1], c=np.log1p(tr['target'].values[s]), cmap=SEQ, s=4)
ax[0].set(title=f'Önce: ham veri PCA\n(PC1 %{100*pca_raw.explained_variance_ratio_[0]:.1f}, tek sütun baskın: {res["pca_once_PC1_en_buyuk_yuk"]})', xlabel='PC1', ylabel='PC2')
s1 = np.random.RandomState(SEED).choice(len(P1), 5000, replace=False)
sc1 = ax[1].scatter(P1[s1, 0], P1[s1, 1], c=np.log1p(tr2['target'].values[s1]), cmap=SEQ, s=4)
ax[1].set(title=f'Sonra: işlenmiş veri PCA\n(PC1 %{100*pca_all.explained_variance_ratio_[0]:.1f}, PC2 %{100*pca_all.explained_variance_ratio_[1]:.1f})', xlabel='PC1', ylabel='PC2')
plt.colorbar(sc1, ax=ax[1], fraction=.045, label='log(1+fiyat)'); plt.subplots_adjust(wspace=0.5)
cv = np.cumsum(pca_all.explained_variance_ratio_)
ax[2].plot(range(1, len(cv) + 1), cv, color=BLUE, lw=2); ax[2].axhline(.95, color=RED, ls='--', lw=1)
ax[2].axvline(res['pca_sonra_95_icin_bilesen'], color=RED, ls='--', lw=1)
ax[2].set(title=f'Sonra: kümülatif açıklanan varyans\n%95 için {res["pca_sonra_95_icin_bilesen"]} bileşen', xlabel='Bileşen sayısı', ylabel='Kümülatif oran')
save('31_pca_once_sonra')

# ---------- 32. Elastic Net katsayıları: Deney I / Deney II ----------
p1 = make_pipeline(SimpleImputer(strategy='constant', fill_value=0, keep_empty_features=True), model()).fit(tr[raw_num], tr['target'])
c1 = pd.Series(p1[-1].coef_, index=raw_num)
c2 = pd.read_csv(OUT + 'deney2_coefs.csv', index_col=0).iloc[:, 0]
c2.index = c2.index.str.replace('num__', '').str.replace('cat__', '')
res['deney1_sifir_katsayi'] = int((c1 == 0).sum()); res['deney1_katsayi'] = len(c1)
res['deney2_sifir_katsayi'] = int((c2 == 0).sum()); res['deney2_katsayi'] = len(c2)
fig, ax = plt.subplots(1, 2, figsize=(18, 6.5)); plt.subplots_adjust(wspace=0.75)
t1 = c1.reindex(c1.abs().sort_values(ascending=False).index).head(15)[::-1]
ax[0].barh(t1.index, t1.values, color=[BLUE if v > 0 else RED for v in t1.values])
ax[0].set(title='Deney I: en büyük 15 katsayı (ham ölçek, TL / birim)\nKatsayılar ölçeğe bağlı, karşılaştırılamaz', xlabel='Katsayı'); ax[0].set_xscale('symlog')
t2 = c2.reindex(c2.abs().sort_values(ascending=False).index).head(15)[::-1]
ax[1].barh(t2.index, t2.values, color=[BLUE if v > 0 else RED for v in t2.values])
ax[1].set(title=f'Deney II: en büyük 15 katsayı (z-score, log fiyat)\n{res["deney2_sifir_katsayi"]}/{res["deney2_katsayi"]} katsayı L1 ile sıfırlandı', xlabel='Katsayı (mavi: fiyatı artırır, kırmızı: düşürür)')
for a in ax: a.tick_params(axis='y', labelsize=9)
save('32_katsayilar')

# ---------- 33. Kovaryans matrisi ----------
kv = ['price_num', 'accommodates', 'bedrooms', 'beds', 'minimum_nights', 'number_of_reviews', 'availability_365', 'review_scores_rating']
cov = l[kv].astype(float).cov(); corr = l[kv].astype(float).corr()
fig, ax = plt.subplots(1, 2, figsize=(16, 6.5))
im = ax[0].imshow(np.sign(cov) * np.log10(1 + np.abs(cov)), cmap=LinearSegmentedColormap.from_list('d', [BLUE, '#f2f2f2', RED]), vmin=-10, vmax=10)
for (i, j), v in np.ndenumerate(cov.values): ax[0].text(j, i, f'{v:.2g}', ha='center', va='center', fontsize=7, color=TXT)
ax[0].set_title('Kovaryans matrisi (renk: işaretli log10 ölçek)\nDeğerler birimlere bağlı: fiyatın varyansı 1,46·10⁹')
im2 = ax[1].imshow(corr, cmap=LinearSegmentedColormap.from_list('d', [BLUE, '#f2f2f2', RED]), vmin=-1, vmax=1)
for (i, j), v in np.ndenumerate(corr.values): ax[1].text(j, i, f'{v:.2f}', ha='center', va='center', fontsize=8, color=TXT)
ax[1].set_title('Korelasyon matrisi (aynı değişkenler)\nKovaryansın birimsiz hali: −1 ile 1 arası')
for a in ax:
    a.set_xticks(range(len(kv))); a.set_xticklabels(kv, rotation=45, ha='right', fontsize=9); a.set_yticks(range(len(kv))); a.set_yticklabels(kv, fontsize=9); a.grid(False)
save('33_kovaryans')

# ---------- 34. Beş sayı özeti ----------
fn = ['accommodates', 'bedrooms', 'beds', 'minimum_nights', 'number_of_reviews', 'review_scores_rating']
five = pd.DataFrame({c: l[c].dropna().astype(float).quantile([0, .25, .5, .75, 1]).values for c in ['price_num'] + fn}, index=['Min', 'Q1', 'Medyan', 'Q3', 'Max']).T
five.round(2).to_csv(OUT + 'bes_sayi_ozeti.csv')
fig, axs = plt.subplots(1, len(fn), figsize=(17, 4.5))
for a, c in zip(axs, fn):
    a.boxplot(l[c].dropna(), widths=.5, patch_artist=True, boxprops=dict(facecolor=BLUE, alpha=.3, color=BLUE), medianprops=dict(color=TXT, lw=2),
              flierprops=dict(marker='o', markersize=2, markerfacecolor=RED, markeredgecolor='none', alpha=.4))
    q1, q3 = l[c].quantile([.25, .75]); n_out = int(((l[c] < q1 - 1.5 * (q3 - q1)) | (l[c] > q3 + 1.5 * (q3 - q1))).sum())
    a.set_title(f'{c}\n{n_out:,} aykırı (IQR)', fontsize=10); a.set_xticks([])
fig.suptitle('Beş sayı özeti ve boxplot: kırmızı noktalar 1,5·IQR dışındaki değerler', fontweight='bold', y=1.08)
save('34_bes_sayi_ozeti')

# ---------- 35. Ölçeklemenin uzaklığa etkisi ----------
nc = ['accommodates', 'bedrooms', 'beds', 'n_baths', 'review_scores_rating', 'availability_365', 'number_of_reviews', 'dist_taksim_km']
S = X.loc[tr_c.sample(10, random_state=SEED).index, nc].fillna(X[nc].median())
D0 = squareform(pdist(S.values)); sc = StandardScaler().fit(X[nc].fillna(X[nc].median())); D1 = squareform(pdist(sc.transform(S)))
contrib = ((S.values[:, None, :] - S.values[None, :, :]) ** 2).sum(axis=(0, 1)); contrib = contrib / contrib.sum()
res['olceksiz_oklid_en_buyuk_katki'] = {nc[i]: round(float(contrib[i]), 3) for i in np.argsort(-contrib)[:3]}
fig, ax = plt.subplots(1, 3, figsize=(17, 5))
names = [f'L{i+1}' for i in range(10)]
for a, D_, t in [(ax[0], D0, 'Ölçekleme öncesi Öklid'), (ax[1], D1, 'Z-score sonrası Öklid')]:
    im = a.imshow(D_, cmap=SEQ); a.grid(False); a.set_xticks(range(10)); a.set_xticklabels(names, fontsize=8); a.set_yticks(range(10)); a.set_yticklabels(names, fontsize=8)
    a.set_title(t); plt.colorbar(im, ax=a, fraction=.045)
ax[2].bar(nc, contrib * 100, color=BLUE, width=.6); ax[2].set(title='Ölçeklemeden önce uzaklığa katkı (%)', ylabel='%'); ax[2].tick_params(axis='x', rotation=45)
save('35_olcekleme_uzaklik')

# ---------- 36. Özellik sayısı değişimi ----------
stages = [('Ham sütun', 90), ('Deney I\n(hazır sayısal)', 58), ('Boş / gereksiz /\nsızıntı sonrası', 55), ('Özellik üretimi\nsonrası', Xtr.shape[1]),
          ('Fazlalık analizi\nsonrası', Xtr.shape[1] - len(rep['redundant_dropped'])), ('Model girdisi\n(one-hot + gösterge)', B.shape[1]),
          ('L1 sonrası\nsıfır olmayan', int((c2 != 0).sum()))]
res['ozellik_asamalari'] = {a.replace('\n', ' '): b for a, b in stages}
fig, ax = plt.subplots(figsize=(13, 4.5))
b = ax.bar([s_[0] for s_ in stages], [s_[1] for s_ in stages], color=[BLUE, BLUE, ORANGE, ORANGE, ORANGE, ORANGE, AQUA], width=.6)
ax.bar_label(b, padding=2, color=TXT); ax.set(title='Özellik sayısının değişimi (mavi: ham / Deney I, turuncu: Deney II hattı, yeşil: Elastic Net\'in tuttuğu)', ylabel='Özellik')
save('36_ozellik_sayisi')

print(json.dumps(res, indent=1, ensure_ascii=False))
json.dump(res, open(OUT + 'ek_gorseller_ozet.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
