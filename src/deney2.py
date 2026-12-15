"""Deney II: aynı model (ElasticNet, aynı parametreler), aynı test satırları, ön işlemeli veri."""
import sys, time, json, os, pickle
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.feature_selection import VarianceThreshold
from common import *
from preprocess import *

CAT = ['room_type', 'property_type', 'neighbourhood', 'yaka', 'license_cat']


def integration_tables():
    """reviews ve calendar özetleri (bir kez hesaplanıp önbelleğe alınır)."""
    f = OUT + 'integration_cache.pkl'
    if os.path.exists(f):
        return pickle.load(open(f, 'rb'))
    t = (reviews_features(), calendar_features())
    pickle.dump(t, open(f, 'wb'))
    return t


def redundant_columns(X, thr=0.95):
    """Korelasyon tabanlı fazlalık analizi: |r| > thr olan çiftlerden ikincisi atılır (train'de hesaplanır)."""
    corr = X.corr().abs()
    upper = corr.where(np.triu(np.ones(corr.shape, dtype=bool), 1))
    return [c for c in upper.columns if (upper[c] > thr).any()]


def build_pipeline(num_cols, scaler=None, imputer=None):
    num = Pipeline([('imp', imputer or SimpleImputer(strategy='median', add_indicator=True)),
                    ('scale', scaler or StandardScaler())])
    cat = Pipeline([('imp', SimpleImputer(strategy='most_frequent')),
                    ('ohe', OneHotEncoder(handle_unknown='infrequent_if_exist', min_frequency=30,
                                          sparse_output=False))])
    pre = ColumnTransformer([('num', num, num_cols), ('cat', cat, CAT)])
    reg = TransformedTargetRegressor(regressor=model(), func=np.log1p, inverse_func=np.expm1)
    return Pipeline([('pre', pre), ('var', VarianceThreshold(0.0)), ('model', reg)])


def prepare(row_filter=True, use_integration=True):
    l = load_listings()
    tr, te = split(l)
    rep = {}
    if row_filter:
        tr, rep = train_row_filter(tr, True)
    rev, cal = integration_tables() if use_integration else (None, None)
    vocab = top_amenities(tr)
    Xtr = engineer(tr, rev, cal).join(amenity_matrix(tr, vocab))
    Xte = engineer(te, rev, cal).join(amenity_matrix(te, vocab))
    num_cols = [c for c in Xtr.columns if c not in CAT]
    drop = redundant_columns(Xtr[num_cols])
    num_cols = [c for c in num_cols if c not in drop]
    rep['redundant_dropped'] = drop
    return tr, te, Xtr, Xte, num_cols, rep


if __name__ == '__main__':
    tr, te, Xtr, Xte, num_cols, rep = prepare()
    assert set(te['id']) == set(pd.read_csv(OUT + 'test_ids.csv')['id']), 'test seti Deney I ile aynı olmalı'
    pipe = build_pipeline(num_cols)
    t = time.time(); pipe.fit(Xtr, tr['target']); dt = time.time() - t
    p = pipe.predict(Xte)
    m = metrics(te['target'].values, p); m['egitim_suresi_sn'] = dt
    m.update(n_train=len(tr), n_test=len(te), n_features_raw=Xtr.shape[1],
             n_features_model=int(pipe[:-1].transform(Xte.iloc[:5]).shape[1]))
    coef = pipe.named_steps['model'].regressor_.coef_
    m['zero_coefs'] = int((coef == 0).sum())
    print(json.dumps(m, indent=1)); print(json.dumps(rep, indent=1, default=str))
    json.dump({**m, 'rapor': rep}, open(OUT + 'deney2_metrics.json', 'w', encoding='utf-8'), indent=1, default=str)
    pd.DataFrame({'id': te['id'], 'y': te['target'], 'pred': p}).to_csv(OUT + 'deney2_preds.csv', index=False)
    names = pipe[:-1].get_feature_names_out()
    pd.Series(coef, index=names).sort_values(key=abs, ascending=False).to_csv(OUT + 'deney2_coefs.csv')

    # Teslim için ön işlenmiş veri seti (rubrik 13): model girdisi + hedef
    Xp_tr = pd.DataFrame(pipe[:-1].transform(Xtr), columns=names, index=Xtr.index).assign(price=tr['target'].values, id=tr['id'].values)
    Xp_te = pd.DataFrame(pipe[:-1].transform(Xte), columns=names, index=Xte.index).assign(price=te['target'].values, id=te['id'].values)
    Xp_tr.to_csv(OUT + 'islenmis_train.csv.gz', index=False); Xp_te.to_csv(OUT + 'islenmis_test.csv.gz', index=False)
