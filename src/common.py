"""Ortak ayarlar: veri yolu, hedef, sızıntı sütunları, sabit train-test ayrımı, model ve metrikler."""
import numpy as np, pandas as pd, time
from sklearn.model_selection import train_test_split
from sklearn.linear_model import ElasticNet
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data') + os.sep    # ham veri dosyaları buraya
OUT = os.path.join(ROOT, 'out') + os.sep      # tüm çıktılar buraya
os.makedirs(OUT + 'fig', exist_ok=True)
SEED = 42
# Deney I ve II'de AYNI model parametreleri (rubrik 6.3)
MODEL_PARAMS = dict(alpha=0.01, l1_ratio=0.5, max_iter=20000, random_state=SEED)

# Hedefin kendisi veya hedeften türetilmiş sütunlar: veri sızıntısı (rubrik 6.3), iki deneyde de çıkarılır
LEAKAGE = ['price', 'price_quote_total_price', 'price_quote_price_per_night',
           'price_quote_raw', 'price_quote_checkin_date', 'price_quote_checkout_date',
           'estimated_revenue_l365d']

def load_listings():
    return pd.read_csv(DATA + 'listings.csv.gz', low_memory=False)

def parse_price(s):
    """'$4,736.32' -> 4736.32 (Deney I için de zorunlu minimum düzenleme)."""
    return s.str.replace(r'[$,]', '', regex=True).astype(float)

def split(df):
    """Hedefi olmayan satırlar çıkarılır, sonra tek seferlik 80/20 ayrım. Test id'leri iki deneyde aynı."""
    df = df.copy()
    df['target'] = parse_price(df['price'])
    df = df[df['target'].notna()]
    tr, te = train_test_split(df, test_size=0.2, random_state=SEED)
    return tr, te

def model():
    return ElasticNet(**MODEL_PARAMS)

def metrics(y, p):
    return dict(MAE=mean_absolute_error(y, p), MSE=mean_squared_error(y, p),
                RMSE=float(np.sqrt(mean_squared_error(y, p))), R2=r2_score(y, p),
                MedAE=float(np.median(np.abs(y - p))))
