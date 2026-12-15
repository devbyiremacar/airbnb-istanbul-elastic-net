"""Ek deney D: eğitim verisinin örnekleme oranı ve yöntemi (SRSWOR vs fiyat dilimine göre stratified).
Hedef (fiyat) dengesiz dağılıyor: pahalı ilanlar az. Stratified örnekleme bu nadir dilimi korur.
Aynı model parametreleri, aynı 4.911 test ilanı."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd, warnings; warnings.filterwarnings('ignore')
from sklearn.metrics import r2_score
from common import *
from deney2 import prepare, build_pipeline
from gorsellestirme_stil import *

tr, te, Xtr, Xte, num_cols, rep = prepare()
band = pd.qcut(tr['target'], 5, labels=False)
rows = []
for frac in [0.05, 0.1, 0.25, 0.5, 1.0]:
    for method in ['SRSWOR', 'Stratified (fiyat dilimi)']:
        if frac == 1.0 and method != 'SRSWOR':
            continue
        idx = (tr.sample(frac=frac, random_state=SEED).index if method == 'SRSWOR'
               else tr.groupby(band).sample(frac=frac, random_state=SEED).index)
        pipe = build_pipeline(num_cols).fit(Xtr.loc[idx], tr.loc[idx, 'target'])
        p = pipe.predict(Xte); y = te['target'].values
        m = metrics(y, p)
        rows.append(dict(oran=frac, yontem=method if frac < 1 else 'Tüm train', n_train=len(idx), MAE=m['MAE'], MedAE=m['MedAE'],
                         R2=m['R2'], R2_log=r2_score(np.log1p(y), np.log1p(np.clip(p, 0, None)))))
        print(rows[-1], flush=True)
df = pd.DataFrame(rows); df.to_csv(OUT + 'ek_deney_d_orneklem.csv', index=False)
fig, ax = plt.subplots(1, 2, figsize=(13, 4.3))
for meth, col in [('SRSWOR', BLUE), ('Stratified (fiyat dilimi)', ORANGE)]:
    s = pd.concat([df[df.yontem == meth], df[df.yontem == 'Tüm train']])
    ax[0].plot(s['oran'] * 100, s['MAE'], marker='o', ms=8, lw=2, color=col, label=meth)
    ax[1].plot(s['oran'] * 100, s['R2_log'], marker='o', ms=8, lw=2, color=col, label=meth)
ax[0].set(title='Eğitim örneklem oranı → MAE (TL)', xlabel='Train\'in yüzde kaçı kullanıldı', xscale='log'); ax[0].legend()
ax[1].set(title='Eğitim örneklem oranı → R² (log fiyat)', xlabel='Train\'in yüzde kaçı kullanıldı', xscale='log'); ax[1].legend()
for a in ax: a.set_xticks([5, 10, 25, 50, 100]); a.set_xticklabels(['%5', '%10', '%25', '%50', '%100'])
plt.savefig(OUT + 'fig/37_orneklem_orani.png'); plt.close()
