"""5.2 ve 9: Temel ve ileri görselleştirmeler + Deney I/II karşılaştırma grafikleri. Çıktı: out/fig/*.png"""
import os, sys, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
from scipy import stats
from common import *
import gorsellestirme_stil  # noqa: F401  (DM_LANG=en ile İngilizce grafik üretimi için)
from preprocess import engineer, train_row_filter, ANADOLU, clean_text

FIG = OUT + 'fig/'
BLUE, ORANGE, AQUA, YELLOW, MAGENTA, GREEN, VIOLET, RED = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647']
TXT, TXT2, GRID = '#191919', '#666666', '#e6e6e6'
SEQ = LinearSegmentedColormap.from_list('seq', ['#eaf2fc', '#9cc3f0', '#257de0', '#0d3f7a'])
DIV = LinearSegmentedColormap.from_list('div', ['#257de0', '#f2f2f2', '#ec4647'])
plt.rcParams.update({'font.size': 11, 'axes.edgecolor': '#bbbbbb', 'axes.labelcolor': TXT, 'xtick.color': TXT2,
                     'ytick.color': TXT2, 'axes.titlecolor': TXT, 'axes.titleweight': 'bold', 'axes.grid': True,
                     'grid.color': GRID, 'grid.linewidth': 0.8, 'axes.spines.top': False, 'axes.spines.right': False,
                     'figure.dpi': 130, 'savefig.bbox': 'tight', 'legend.frameon': False})


def save(name):
    plt.savefig(FIG + name + '.png'); plt.close('all')


l = load_listings()
l['price_num'] = parse_price(l['price'])
tr, te = split(l)
tr_clean, _ = train_row_filter(tr, True)

# ============ TEMEL GÖRSELLEŞTİRMELER ============
# Histogram: ham fiyat vs log fiyat (önce / sonra)
fig, ax = plt.subplots(1, 2, figsize=(12, 4))
ax[0].hist(tr['target'], bins=100, color=BLUE, edgecolor='white', linewidth=0.5)
ax[0].set(title='Önce: ham fiyat (train)', xlabel='Gecelik fiyat (TL)', ylabel='İlan sayısı'); ax[0].set_yscale('log')
ax[1].hist(np.log1p(tr_clean['target']), bins=60, color=ORANGE, edgecolor='white', linewidth=0.5)
ax[1].set(title='Sonra: log(1+fiyat), aykırılar çıkarıldı', xlabel='log(1+fiyat)', ylabel='İlan sayısı')
save('01_histogram_fiyat_once_sonra')

# Boxplot önce/sonra
fig, ax = plt.subplots(1, 2, figsize=(12, 4))
for a, d, c, t in [(ax[0], tr['target'], BLUE, 'Önce: ham fiyat'), (ax[1], tr_clean['target'], ORANGE, 'Sonra: IQR sonrası fiyat')]:
    a.boxplot(d, vert=False, widths=0.5, patch_artist=True, boxprops=dict(facecolor=c, alpha=.35, color=c),
              medianprops=dict(color=TXT, linewidth=2), flierprops=dict(marker='o', markersize=3, markerfacecolor=c, alpha=.4, markeredgecolor='none'))
    a.set(title=t, xlabel='TL', yticks=[]); a.set_xscale('log')
save('02_boxplot_fiyat_once_sonra')

# Q-Q plot önce/sonra + Quantile plot
fig, ax = plt.subplots(1, 3, figsize=(15, 4))
for a, d, c, t in [(ax[0], tr['target'], BLUE, 'Q-Q: ham fiyat'), (ax[1], np.log1p(tr_clean['target']), ORANGE, 'Q-Q: log fiyat (sonra)')]:
    (osm, osr), (s, i, r) = stats.probplot(d, dist='norm')
    a.scatter(osm, osr, s=4, color=c, alpha=.5); a.plot(osm, s * osm + i, color=TXT, lw=1.5)
    a.set(title=f'{t} (r={r:.3f})', xlabel='Teorik normal çeyrekler', ylabel='Gözlenen')
q = np.sort(tr_clean['target']); f = (np.arange(1, len(q) + 1) - .5) / len(q)
ax[2].plot(f, q, color=ORANGE, lw=2); ax[2].set(title='Quantile plot (temiz train)', xlabel='f-değeri', ylabel='Fiyat (TL)')
for p_ in [.25, .5, .75]:
    ax[2].axvline(p_, color=TXT2, lw=.8, ls='--')
save('03_qq_quantile')

# Eksik değer grafiği (bar + heatmap)
miss = (l.isna().mean() * 100).sort_values(ascending=False)
miss = miss[miss > 0]
fig, ax = plt.subplots(figsize=(10, 7))
ax.barh(miss.index[::-1], miss.values[::-1], color=[RED if v == 100 else BLUE for v in miss.values[::-1]], height=.7)
ax.set(title='Eksik değer oranı (kırmızı: %100 boş sütun)', xlabel='% eksik'); ax.tick_params(axis='y', labelsize=8)
save('04_eksik_deger_bar')
cols_m = [c for c in miss.index if miss[c] < 100]
samp = l[cols_m].sample(400, random_state=SEED).isna().astype(int)
fig, ax = plt.subplots(figsize=(10, 5))
ax.imshow(samp.T, aspect='auto', cmap=LinearSegmentedColormap.from_list('m', ['#f2f2f2', BLUE]), interpolation='nearest')
ax.set_yticks(range(len(cols_m))); ax.set_yticklabels(cols_m, fontsize=8); ax.set(title='Eksik değer haritası (400 rastgele ilan, mavi = eksik)', xlabel='İlan'); ax.grid(False)
save('05_eksik_deger_heatmap')

# Scatter + scatter matrix
fig, ax = plt.subplots(1, 2, figsize=(12, 4.5))
ax[0].scatter(tr['accommodates'] + np.random.uniform(-.3, .3, len(tr)), tr['target'], s=3, alpha=.3, color=BLUE)
ax[0].set(title='Önce: kapasite ~ ham fiyat', xlabel='accommodates', ylabel='Fiyat (TL)')
ax[1].scatter(tr_clean['accommodates'] + np.random.uniform(-.3, .3, len(tr_clean)), np.log1p(tr_clean['target']), s=3, alpha=.3, color=ORANGE)
ax[1].set(title='Sonra: kapasite ~ log fiyat', xlabel='accommodates', ylabel='log(1+fiyat)')
save('06_scatter_once_sonra')
sm_cols = ['accommodates', 'bedrooms', 'beds', 'review_scores_rating', 'availability_365']
smd = tr_clean[sm_cols].assign(log_fiyat=np.log1p(tr_clean['target'])).dropna().sample(1500, random_state=SEED)
pd.plotting.scatter_matrix(smd, figsize=(11, 11), s=4, alpha=.35, color=BLUE, hist_kwds=dict(color=BLUE, bins=25, edgecolor='white'))
plt.suptitle('Scatter plot matrix (temiz train, 1.500 örnek)', fontweight='bold')
save('07_scatter_matrix')

# Bar chart: oda tipi ve ilçe
fig, ax = plt.subplots(1, 2, figsize=(14, 5), gridspec_kw=dict(width_ratios=[1, 2]))
rt = l['room_type'].value_counts(); ax[0].bar(rt.index, rt.values, color=BLUE, width=.6); ax[0].set(title='Oda tipine göre ilan sayısı'); ax[0].tick_params(axis='x', rotation=20)
nb = l.groupby('neighbourhood_cleansed')['price_num'].median().sort_values(ascending=False).head(20)
ax[1].bar(nb.index, nb.values, color=[ORANGE if n in ANADOLU else BLUE for n in nb.index], width=.7)
ax[1].set(title='Medyan fiyatı en yüksek 20 ilçe (mavi: Avrupa, turuncu: Anadolu)', ylabel='Medyan TL'); ax[1].tick_params(axis='x', rotation=60)
save('08_bar_oda_ilce')

# Korelasyon heatmap önce / sonra
num_raw = [c for c in l.select_dtypes('number').columns if l[c].notna().any() and l[c].nunique() > 1 and c not in ('id', 'host_id', 'scrape_id', 'host_profile_id')]
Xc = engineer(tr_clean).select_dtypes('number')
for name, M, t in [('09_korelasyon_once', l[num_raw].corr(), f'Önce: {len(num_raw)} ham sayısal sütun'),
                   ('10_korelasyon_sonra', Xc.corr(), f'Sonra: {Xc.shape[1]} işlenmiş sayısal özellik')]:
    fig, ax = plt.subplots(figsize=(12, 10))
    im = ax.imshow(M, cmap=DIV, vmin=-1, vmax=1); ax.grid(False)
    ax.set_xticks(range(len(M))); ax.set_xticklabels(M.columns, rotation=90, fontsize=6)
    ax.set_yticks(range(len(M))); ax.set_yticklabels(M.columns, fontsize=6)
    plt.colorbar(im, fraction=.03); ax.set_title('Pearson korelasyon matrisi. ' + t)
    save(name)

# ============ İLERİ DÜZEY GÖRSELLEŞTİRMELER ============
# Tag cloud (reviews: İngilizce ve Türkçe ayrı)
from wordcloud import WordCloud, STOPWORDS
r = pd.read_csv(DATA + 'reviews.csv.gz', usecols=['comments']).sample(80000, random_state=SEED)
txt = clean_text(r['comments']).str.lower()
tr_mask = txt.str.contains('[çğışöü]')
tr_stop = set('ve bir bu çok için ile da de ama ben biz siz o en daha gibi her şey var yok olarak olan oldu mı mi kadar sonra çünkü ise yine hem tekrar teşekkürler'.split())
fig, ax = plt.subplots(1, 2, figsize=(16, 6))
for a, s, sw, t in [(ax[0], txt[~tr_mask], STOPWORDS | {'br', 'place', 'stay', 'us'}, 'İngilizce yorumlar'), (ax[1], txt[tr_mask], tr_stop, 'Türkçe yorumlar')]:
    wc = WordCloud(width=900, height=500, background_color='white', stopwords=sw, colormap=LinearSegmentedColormap.from_list('wc', ['#5b9be8', '#0d3f7a']), max_words=120, random_state=SEED).generate(' '.join(s))
    a.imshow(wc); a.axis('off'); a.set_title(f'Tag Cloud: {t} ({len(s):,} yorum)')
save('11_tag_cloud')

# Tree-map: ilçe büyüklüğü = ilan sayısı, renk = medyan fiyat
import squarify
g = l.groupby('neighbourhood_cleansed').agg(n=('id', 'size'), med=('price_num', 'median')).sort_values('n', ascending=False)
top = g.head(20); other = g.iloc[20:]
top = pd.concat([top, pd.DataFrame({'n': [other['n'].sum()], 'med': [np.average(other['med'].fillna(other['med'].median()), weights=other['n'])]}, index=['Diğer 19 ilçe'])])
norm = matplotlib.colors.Normalize(top['med'].min(), top['med'].max())
fig, ax = plt.subplots(figsize=(14, 7))
squarify.plot(sizes=top['n'], label=[f'{i}\n{n:,}' for i, n in zip(top.index, top['n'])], color=[SEQ(norm(v)) for v in top['med']],
              ax=ax, pad=False, text_kwargs=dict(fontsize=10), edgecolor='white', linewidth=2)
for t_, v_ in zip(ax.texts, top['med']):
    t_.set_color('white' if norm(v_) > .45 else TXT)
sm = plt.cm.ScalarMappable(norm=norm, cmap=SEQ); plt.colorbar(sm, ax=ax, fraction=.03, label='Medyan fiyat (TL)')
ax.axis('off'); ax.set_title('Tree-Map: ilçelere göre ilan sayısı (alan) ve medyan fiyat (renk)')
save('12_treemap')

# Hiyerarşik görselleştirme (sunburst): İstanbul -> Yaka -> İlçe
l['yaka'] = np.where(l['neighbourhood_cleansed'].isin(ANADOLU), 'Anadolu', 'Avrupa')
h = l.groupby(['yaka', 'neighbourhood_cleansed']).size()
fig, ax = plt.subplots(figsize=(9, 9))
yk = h.groupby(level=0).sum()
ax.pie(yk, radius=.6, labels=[f'{k}\n{v:,}' for k, v in yk.items()], labeldistance=.45, colors=[ORANGE, BLUE],
       wedgeprops=dict(width=.6, edgecolor='white', linewidth=2), textprops=dict(color='white', fontweight='bold'))
inner_cols = []
for (y, n), v in h.items():
    inner_cols.append(matplotlib.colors.to_rgba(ORANGE if y == 'Anadolu' else BLUE, .35 + .65 * (v / h.max()) ** .3))
labs = [n if v > 400 else '' for (y, n), v in h.items()]
ax.pie(h, radius=1, labels=labs, labeldistance=1.05, colors=inner_cols, wedgeprops=dict(width=.4, edgecolor='white', linewidth=1), textprops=dict(fontsize=8, color=TXT))
ax.set_title('Hiyerarşik görselleştirme: İstanbul → Yaka → İlçe (ilan sayısı)')
save('13_hiyerarsi_sunburst')

# Social network: çok ilanlı ilk 25 host ve ilçeler (iki parçalı graf)
import networkx as nx
hosts = l.groupby('host_id').size().nlargest(25).index
e = l[l['host_id'].isin(hosts)].groupby(['host_id', 'neighbourhood_cleansed']).size().reset_index(name='w')
G = nx.Graph()
for _, row in e.iterrows():
    G.add_node(f'H{row.host_id}', kind='host'); G.add_node(row.neighbourhood_cleansed, kind='ilce')
    G.add_edge(f'H{row.host_id}', row.neighbourhood_cleansed, weight=row.w)
pos = nx.spring_layout(G, k=.6, seed=SEED, weight=None)
fig, ax = plt.subplots(figsize=(13, 10))
nx.draw_networkx_edges(G, pos, width=[.4 + np.log1p(G[u][v]['weight']) * .5 for u, v in G.edges], edge_color='#bbbbbb', ax=ax)
hn = [n for n in G if G.nodes[n]['kind'] == 'host']; dn = [n for n in G if G.nodes[n]['kind'] == 'ilce']
nx.draw_networkx_nodes(G, pos, nodelist=hn, node_size=[30 + 3 * G.degree(n, weight='weight') ** .8 for n in hn], node_color=ORANGE, edgecolors='white', ax=ax)
nx.draw_networkx_nodes(G, pos, nodelist=dn, node_size=500, node_color=BLUE, edgecolors='white', ax=ax)
nx.draw_networkx_labels(G, pos, labels={n: n for n in dn}, font_size=8, font_color=TXT, ax=ax)
ax.set_title('Social Network: en çok ilanı olan 25 host (turuncu) ve ilan verdikleri ilçeler (mavi)\nKenar kalınlığı = ilan sayısı'); ax.axis('off')
save('14_social_network')

# Pixel-oriented: calendar müsaitlik matrisi (300 ilan x 366 gün)
c = pd.read_csv(DATA + 'calendar.csv.gz', usecols=['listing_id', 'date', 'available'])
ids = l['id'].sample(300, random_state=SEED)
cm = c[c['listing_id'].isin(ids)].assign(a=lambda d: (d['available'] == 't').astype(int)).pivot(index='listing_id', columns='date', values='a')
cm = cm.loc[cm.mean(axis=1).sort_values().index]
fig, ax = plt.subplots(figsize=(14, 6))
ax.imshow(cm.values, aspect='auto', cmap=LinearSegmentedColormap.from_list('px', ['#f2f2f2', BLUE]), interpolation='nearest'); ax.grid(False)
months = [i for i, d in enumerate(cm.columns) if d.endswith('-01')]
ax.set_xticks(months); ax.set_xticklabels([cm.columns[i][:7] for i in months], rotation=45)
ax.set(title='Pixel-oriented: 300 ilanın 365 günlük müsaitliği (her piksel bir gün, mavi = müsait)', xlabel='Tarih', ylabel='İlan (müsaitliğe göre sıralı)')
save('15_pixel_calendar')

# Parallel coordinates (fiyat dilimine göre renkli)
pc_cols = ['accommodates', 'bedrooms', 'beds', 'review_scores_rating', 'availability_365', 'number_of_reviews']
pcd = tr_clean[pc_cols + ['target']].dropna().sample(600, random_state=SEED)
pcd['dilim'] = pd.qcut(pcd['target'], 3, labels=['Ucuz', 'Orta', 'Pahalı'])
Z = (pcd[pc_cols] - pcd[pc_cols].min()) / (pcd[pc_cols].max() - pcd[pc_cols].min())
fig, ax = plt.subplots(figsize=(13, 5))
for lab, col in zip(['Ucuz', 'Orta', 'Pahalı'], [BLUE, YELLOW, RED]):
    for _, row in Z[pcd['dilim'] == lab].iterrows():
        ax.plot(range(len(pc_cols)), row.values, color=col, alpha=.18, lw=1)
    ax.plot([], [], color=col, lw=2, label=lab)
ax.set_xticks(range(len(pc_cols))); ax.set_xticklabels(pc_cols); ax.legend(title='Fiyat dilimi')
ax.set(title='Parallel coordinates (600 ilan, min-max ölçekli)', ylabel='Ölçeklenmiş değer')
save('16_parallel_coordinates')

# Geometric projection: harita (geojson) üzerinde ilçe medyan fiyatı + ilanlar
from shapely.geometry import shape
gj = json.load(open(DATA + 'neighbourhoods.geojson', encoding='utf-8'))
med = l.groupby('neighbourhood_cleansed')['price_num'].median()
norm = matplotlib.colors.LogNorm(med.min(), med.max())
fig, ax = plt.subplots(figsize=(14, 8))
for f in gj['features']:
    n = f['properties']['neighbourhood']; geom = shape(f['geometry'])
    for poly in getattr(geom, 'geoms', [geom]):
        x, y = poly.exterior.xy; ax.fill(x, y, color=SEQ(norm(med.get(n, np.nan))), edgecolor='white', linewidth=1)
s = l.sample(4000, random_state=SEED); ax.scatter(s['longitude'], s['latitude'], s=1, color=TXT, alpha=.25)
plt.colorbar(plt.cm.ScalarMappable(norm=norm, cmap=SEQ), ax=ax, fraction=.03, label='Medyan fiyat (TL, log ölçek)')
ax.set(title='Coğrafi projeksiyon: ilçe medyan fiyatı ve 4.000 ilanın konumu', xlabel='Boylam', ylabel='Enlem'); ax.set_aspect(1.3); ax.grid(False)
save('17_harita')

# ============ MODEL KARŞILAŞTIRMA GRAFİKLERİ ============
d1 = pd.read_csv(OUT + 'deney1_preds.csv'); d2 = pd.read_csv(OUT + 'deney2_preds.csv')
m1 = json.load(open(OUT + 'deney1_metrics.json', encoding='utf-8')); m2 = json.load(open(OUT + 'deney2_metrics.json', encoding='utf-8'))
fig, ax = plt.subplots(1, 2, figsize=(12, 5), sharex=True, sharey=True)
for a, d, c, t in [(ax[0], d1, BLUE, f"Deney I (R²={m1['R2']:.3f})"), (ax[1], d2, ORANGE, f"Deney II (R²={m2['R2']:.3f})")]:
    a.scatter(d['y'], d['pred'].clip(lower=50), s=4, alpha=.35, color=c); a.plot([50, 5e5], [50, 5e5], color=TXT, lw=1.2, ls='--')
    a.set(title=t, xlabel='Gerçek fiyat (TL)', ylabel='Tahmin (TL)', xscale='log', yscale='log')
save('18_gercek_vs_tahmin')

fig, ax = plt.subplots(1, 2, figsize=(12, 4))
for d, c, lab in [(d1, BLUE, 'Deney I'), (d2, ORANGE, 'Deney II')]:
    e = d['y'] - d['pred']; ax[0].hist(e.clip(-20000, 20000), bins=80, color=c, alpha=.55, label=lab)
    ax[1].scatter(d['pred'].clip(lower=50), e, s=3, alpha=.3, color=c, label=lab)
ax[0].set(title='Hata (gerçek − tahmin) dağılımı', xlabel='TL (±20.000 kırpıldı)', ylabel='İlan'); ax[0].legend()
ax[1].set(title='Residual plot', xlabel='Tahmin (TL)', ylabel='Hata (TL)', xscale='log', yscale='symlog'); ax[1].axhline(0, color=TXT, lw=1); ax[1].legend()
save('19_hata_grafikleri')

# Metrik karşılaştırma barları (her metrik kendi ekseninde, çift eksen yok)
mets = [('MAE', 'TL'), ('MedAE', 'TL'), ('RMSE', 'TL'), ('R2', '')]
fig, ax = plt.subplots(1, 4, figsize=(15, 3.8))
for a, (k, u) in zip(ax, mets):
    v = [m1[k], m2[k]]; b = a.bar(['Deney I', 'Deney II'], v, color=[BLUE, ORANGE], width=.55)
    a.set_title(k + (f' ({u})' if u else '')); a.bar_label(b, fmt='%.3f' if k == 'R2' else '%.0f', color=TXT, padding=2)
save('20_metrik_karsilastirma')

ek = pd.read_csv(OUT + 'ek_deneyler.csv')
ab = ek[ek['grup'] == 'adim_adim']
fig, ax = plt.subplots(1, 2, figsize=(14, 4.5))
x = range(len(ab)); labels = [s.split(' ', 1)[0] for s in ab['deney']]
ax[0].plot(x, ab['MAE'], marker='o', color=BLUE, lw=2, ms=8, label='MAE'); ax[0].plot(x, ab['MedAE'], marker='o', color=ORANGE, lw=2, ms=8, label='Medyan AE')
ax[0].set(title='Adım adım: hata (TL)', xticks=list(x), xticklabels=labels, xlabel='Deney adımı'); ax[0].legend()
ax[1].plot(x, ab['R2_log'], marker='o', color=AQUA, lw=2, ms=8); ax[1].set(title='Adım adım: R² (log fiyat)', xticks=list(x), xticklabels=labels, xlabel='Deney adımı')
fig.text(.5, -.06, ' | '.join(ab['deney']), ha='center', fontsize=8, color=TXT2, wrap=True)
save('21_adim_adim')

fig, ax = plt.subplots(1, 3, figsize=(15, 4))
for a, grp, t in [(ax[0], 'normalizasyon', 'Normalizasyon yöntemi'), (ax[1], 'imputation', 'Eksik değer doldurma'), (ax[2], 'aykiri', 'Aykırı değer yöntemi')]:
    s = ek[ek['grup'] == grp]; b = a.bar([d.split(': ')[1] for d in s['deney']], s['MAE'], color=BLUE, width=.6)
    a.set(title=f'{t}: MAE (TL)', ylim=(s['MAE'].min() * .95, s['MAE'].max() * 1.02)); a.bar_label(b, fmt='%.0f', padding=2, color=TXT)
save('22_yontem_karsilastirma')

# Normalizasyon öncesi / sonrası dağılım
from sklearn.preprocessing import MinMaxScaler, StandardScaler
v = tr_clean[['accommodates', 'number_of_reviews', 'availability_365']].astype(float)
fig, ax = plt.subplots(1, 3, figsize=(15, 4))
for a, (t, X) in zip(ax, [('Önce (ham ölçek)', v.values), ('Min-Max', MinMaxScaler().fit_transform(v)), ('Z-score', StandardScaler().fit_transform(v))]):
    a.boxplot(X, tick_labels=list(v.columns), patch_artist=True, boxprops=dict(facecolor=BLUE, alpha=.3, color=BLUE), medianprops=dict(color=TXT),
              flierprops=dict(marker='o', markersize=2, alpha=.3)); a.set_title(t); a.tick_params(axis='x', rotation=15)
save('23_normalizasyon_once_sonra')

# Eğitim süresi
fig, ax = plt.subplots(figsize=(5, 3.5)); b = ax.bar(['Deney I', 'Deney II'], [m1['egitim_suresi_sn'], m2['egitim_suresi_sn']], color=[BLUE, ORANGE], width=.55)
ax.bar_label(b, fmt='%.2f sn', color=TXT, padding=2); ax.set_title('Eğitim süresi')
save('24_egitim_suresi')

# Q-Q ve quantile plot'u sunumda ayrı slaytlar için ikiye böl
from PIL import Image
_im = Image.open(FIG + '03_qq_quantile.png'); _w, _h = _im.size
_im.crop((0, 0, int(_w * 0.655), _h)).save(FIG + '03a_qq.png')
_im.crop((int(_w * 0.655), 0, _w, _h)).save(FIG + '03b_quantile.png')

# Ham verideki sayısal özelliklerin histogramları
cols_h = ['price_num', 'accommodates', 'bedrooms', 'minimum_nights', 'number_of_reviews', 'availability_365', 'review_scores_rating', 'reviews_per_month']
fig, axs = plt.subplots(2, 4, figsize=(17, 7))
for a, c in zip(axs.flat, cols_h):
    x = l[c].dropna().astype(float)
    if c == 'price_num': x = x[x < x.quantile(.99)]
    a.hist(x, bins=40, color=BLUE, edgecolor='white', linewidth=.5)
    a.set_title(c + (' (%99 altı)' if c == 'price_num' else '') + f'\nçarpıklık {l[c].dropna().astype(float).skew():.2f}', fontsize=10)
fig.suptitle('Ham verideki sayısal özelliklerin histogramları', fontweight='bold'); plt.tight_layout()
save('38_histogramlar')
print('ok')
