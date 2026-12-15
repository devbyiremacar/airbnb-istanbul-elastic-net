"""Ek deneyler (rubrik bölüm 10): her ön işleme adımının katkısı ve alternatif yöntem karşılaştırmaları.
Hepsinde: aynı ElasticNet parametreleri, aynı test satırları, aynı metrikler."""
import os, sys, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.impute import SimpleImputer, KNNImputer
from sklearn.experimental import enable_iterative_imputer  # noqa
from sklearn.impute import IterativeImputer
from sklearn.preprocessing import StandardScaler, MinMaxScaler, OneHotEncoder, FunctionTransformer
from sklearn.feature_selection import VarianceThreshold
from sklearn.decomposition import PCA
from sklearn.metrics import r2_score
from common import *
from preprocess import *
from deney2 import CAT, integration_tables, redundant_columns


class DecimalScaler(BaseEstimator, TransformerMixin):
    """Decimal scaling: x / 10^j, j = train'deki max|x|'i 1'in altına indiren en küçük tam sayı."""
    def fit(self, X, y=None):
        m = np.nanmax(np.abs(X), axis=0); m[m == 0] = 1
        self.div_ = 10 ** np.ceil(np.log10(m + 1e-12)); return self
    def transform(self, X): return X / self.div_


class MADScaler(BaseEstimator, TransformerMixin):
    """Ortalama mutlak sapma tabanlı standardizasyon: (x - mean) / MAD (Han & Kamber)."""
    def fit(self, X, y=None):
        self.mu_ = np.nanmean(X, axis=0); self.s_ = np.nanmean(np.abs(X - self.mu_), axis=0)
        self.s_[self.s_ == 0] = 1; return self
    def transform(self, X): return (X - self.mu_) / self.s_


SCALERS = {'yok': FunctionTransformer(), 'minmax': MinMaxScaler(), 'zscore': StandardScaler(),
           'decimal': DecimalScaler(), 'mad': MADScaler()}
IMPUTERS = {'sabit_0': SimpleImputer(strategy='constant', fill_value=0), 'ortalama': SimpleImputer(strategy='mean'),
            'medyan': SimpleImputer(strategy='median'), 'knn': KNNImputer(n_neighbors=5),
            'iteratif': IterativeImputer(max_iter=10, random_state=SEED)}

L = load_listings()
TR0, TE = split(L)
REV, CAL = integration_tables()


def outlier_filter(tr, method):
    y = np.log1p(tr['target'])
    if method == 'yok':
        return tr
    if method == 'iqr':
        q1, q3 = y.quantile([.25, .75]); i = q3 - q1; return tr[y.between(q1 - 1.5 * i, q3 + 1.5 * i)]
    if method == 'zscore':
        return tr[((y - y.mean()) / y.std()).abs() <= 3]
    if method == 'kume':   # kümeleme tabanlı: k-means merkezine uzaklığı en büyük %3
        from sklearn.cluster import KMeans
        Z = StandardScaler().fit_transform(np.c_[y, tr[['accommodates', 'latitude', 'longitude']].fillna(0)])
        km = KMeans(8, random_state=SEED, n_init=10).fit(Z)
        d = np.linalg.norm(Z - km.cluster_centers_[km.labels_], axis=1)
        return tr[d <= np.quantile(d, 0.97)]


def run(name, clean=True, outliers='iqr', scaler='zscore', imputer='medyan', log_target=True,
        integration=True, amenities=True, feat_sel=True, pca=None):
    tr = TR0
    if clean:
        tr = tr.drop_duplicates(subset=[c for c in tr.columns if c not in ('id', 'listing_url')])
        tr = tr.drop_duplicates(subset=['host_id', 'name', 'latitude', 'longitude', 'target'])
    tr = outlier_filter(tr, outliers)
    if clean:
        rev, cal = (REV, CAL) if integration else (None, None)
        Xtr, Xte = engineer(tr, rev, cal), engineer(TE, rev, cal)
        if amenities:
            v = top_amenities(tr); Xtr = Xtr.join(amenity_matrix(tr, v)); Xte = Xte.join(amenity_matrix(TE, v))
        num = [c for c in Xtr.columns if c not in CAT]; cat = CAT
        if feat_sel:
            d = redundant_columns(Xtr[num]); num = [c for c in num if c not in d]
    else:   # ham sayısal sütunlar (Deney I girdisi)
        num = [c for c in L.select_dtypes('number').columns if c not in LEAKAGE + ['target']]
        Xtr, Xte, cat = tr[num], TE[num], []
    imp = IMPUTERS[imputer]
    steps = [('imp', imp), ('scale', SCALERS[scaler])]
    tfs = [('num', Pipeline(steps), num)]
    if cat:
        tfs.append(('cat', Pipeline([('imp', SimpleImputer(strategy='most_frequent')),
                                     ('ohe', OneHotEncoder(handle_unknown='infrequent_if_exist', min_frequency=30,
                                                           sparse_output=False))]), cat))
    pipe = [('pre', ColumnTransformer(tfs))]
    if feat_sel: pipe.append(('var', VarianceThreshold(0.0)))
    if pca: pipe.append(('pca', PCA(n_components=pca, random_state=SEED)))
    reg = TransformedTargetRegressor(regressor=model(), func=np.log1p, inverse_func=np.expm1) if log_target else model()
    pipe = Pipeline(pipe + [('model', reg)])
    import warnings; warnings.filterwarnings('ignore')
    t = time.time(); pipe.fit(Xtr, tr['target']); dt = time.time() - t
    p = pipe.predict(Xte); y = TE['target'].values
    m = metrics(y, p)
    m.update(R2_log=r2_score(np.log1p(y), np.log1p(np.clip(p, 0, None))), negatif_tahmin=int((p < 0).sum()),
             sure_sn=round(dt, 2), n_train=len(tr), n_ozellik=int(pipe[:-1].transform(Xte.iloc[:3]).shape[1]))
    print(name, {k: round(v, 3) if isinstance(v, float) else v for k, v in m.items()}, flush=True)
    return {'deney': name, **m}


if __name__ == '__main__':
    rows = []
    # 1) Adım adım katkı (ablation)
    R = lambda *a, **k: rows.append({'grup': 'adim_adim', **run(*a, **k)})
    R('1 Orijinal (Deney I)', clean=False, outliers='yok', scaler='yok', imputer='sabit_0', log_target=False, feat_sel=False)
    R('2 + Temizleme ve özellik çıkarımı', outliers='iqr', scaler='yok', log_target=False, integration=False, feat_sel=False)
    R('3 + Z-score normalizasyon', scaler='zscore', log_target=False, integration=False, feat_sel=False)
    R('4 + Log dönüşümü (hedef)', integration=False, feat_sel=False)
    R('5 + Veri bütünleştirme (reviews, calendar)', feat_sel=False)
    R('6 + Özellik seçimi (fazlalık + varyans) = Deney II')
    R('7 + PCA (%95 varyans)', pca=0.95)
    # 2) Normalizasyon karşılaştırması
    for s in ['yok', 'minmax', 'zscore', 'decimal', 'mad']:
        rows.append({'grup': 'normalizasyon', **run(f'norm: {s}', scaler=s)})
    # 3) Eksik değer doldurma karşılaştırması
    for i in ['sabit_0', 'ortalama', 'medyan', 'knn', 'iteratif']:
        rows.append({'grup': 'imputation', **run(f'imp: {i}', imputer=i)})
    # 4) Aykırı değer yöntemi karşılaştırması
    for o in ['yok', 'iqr', 'zscore', 'kume']:
        rows.append({'grup': 'aykiri', **run(f'aykiri: {o}', outliers=o)})
    df = pd.DataFrame(rows); df.to_csv(OUT + 'ek_deneyler.csv', index=False)
