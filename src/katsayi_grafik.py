"""Deney I ve Deney II Elastic Net katsayı grafikleri (ayrı ayrı)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pandas as pd, warnings; warnings.filterwarnings('ignore')
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from common import *
from gorsellestirme_stil import *
l = load_listings(); tr, te = split(l)
raw_num = [c for c in l.select_dtypes('number').columns if c not in LEAKAGE + ['target']]
p1 = make_pipeline(SimpleImputer(strategy='constant', fill_value=0, keep_empty_features=True), model()).fit(tr[raw_num], tr['target'])
c1 = pd.Series(p1[-1].coef_, index=raw_num)
c2 = pd.read_csv(OUT + 'deney2_coefs.csv', index_col=0).iloc[:, 0]
c2.index = c2.index.str.replace('num__', '').str.replace('cat__', '')
for name, c, t, xl, log in [('32a_katsayi_deney1', c1, f'Deney I: en büyük 15 katsayı (ham ölçek)\n{int((c1 == 0).sum())}/{len(c1)} katsayı sıfır', 'Katsayı (TL / birim, symlog eksen)', True),
                            ('32b_katsayi_deney2', c2, f'Deney II: en büyük 15 katsayı (z-score, log fiyat)\n{int((c2 == 0).sum())}/{len(c2)} katsayı L1 ile sıfırlandı', 'Katsayı (mavi: fiyatı artırır, kırmızı: düşürür)', False)]:
    t_ = c.reindex(c.abs().sort_values(ascending=False).index).head(15)[::-1]
    fig, ax = plt.subplots(figsize=(9, 6.5))
    ax.barh(t_.index, t_.values, color=[BLUE if v > 0 else RED for v in t_.values], height=.7)
    ax.set(title=t, xlabel=xl); ax.axvline(0, color=TXT2, lw=1)
    if log: ax.set_xscale('symlog')
    plt.savefig(OUT + 'fig/' + name + '.png'); plt.close()
