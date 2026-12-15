"""Deney I: ön işleme yapılmadan baseline.
Zorunlu minimum düzenlemeler (sunumda belirtilecek):
 1) price metnini sayıya çevirme, hedefi boş satırları çıkarma
 2) Elastic Net sadece sayı kabul ettiği için yalnızca hazır sayısal sütunlar
 3) Elastic Net NaN kabul etmediği için NaN -> 0 (sabit)
 4) Sızıntı sütunları (price_quote_*, estimated_revenue_l365d) çıkarıldı (rubrik 6.3 gereği)
"""
import os, sys, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from common import *

l = load_listings()
tr, te = split(l)
te[['id']].to_csv(OUT + 'test_ids.csv', index=False)
feats = [c for c in l.select_dtypes('number').columns if c not in LEAKAGE + ['target']]
pipe = make_pipeline(SimpleImputer(strategy='constant', fill_value=0, keep_empty_features=True), model())
t = time.time(); pipe.fit(tr[feats], tr['target']); dt = time.time() - t
p = pipe.predict(te[feats])
m = metrics(te['target'].values, p); m['egitim_suresi_sn'] = dt
m.update(n_train=len(tr), n_test=len(te), n_features=len(feats))
print(json.dumps(m, indent=1))
json.dump(m, open(OUT + 'deney1_metrics.json', 'w', encoding='utf-8'), indent=1)
pd.DataFrame({'id': te['id'], 'y': te['target'], 'pred': p}).to_csv(OUT + 'deney1_preds.csv', index=False)
