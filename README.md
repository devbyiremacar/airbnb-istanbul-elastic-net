# Veri Madenciliği Projesi: Inside Airbnb İstanbul, Elastic Net Regresyon

**Veri kaynağı:** https://insideairbnb.com/get-the-data/ → Istanbul, Marmara, Turkey, **25 Eylül 2026** snapshot'ı (CC BY 4.0)
**Problem:** Regresyon (gecelik fiyat tahmini) · **Algoritma:** Elastic Net (alpha=0.01, l1_ratio=0.5)

## Klasör yapısı
```
airbnb-proje/
├── data/                 # 5 ham dosyayı buraya koyun (listings.csv.gz, calendar.csv.gz,
│                         #   reviews.csv.gz, neighbourhoods.csv, neighbourhoods.geojson)
├── src/                  # tüm kaynak kodlar
├── out/                  # kodlar çalışınca oluşur (sonuçlar + out/fig grafikleri)
├── cikti/                # hazır çalıştırılmış çıktılar (tablolar, json, grafikler/)
├── islenmis_veri/        # ön işleme sonrası train/test (model girdisi + price)
├── sunum/                # airbnb_istanbul_sunum.pptx (+ sunumu üreten build_sunum.js)
├── kirlilik_envanteri.md # ham veride ölçülen problemler
├── sonuclar.md           # Deney I / II ve ek deney sonuçları
└── requirements.txt
```

## Veri seti
Ham veri boyutu nedeniyle depoya eklenmedi. Projede kullanılan **Inside Airbnb İstanbul, 25 Eylül 2026** snapshot'ının doğrudan indirme linkleri (lisans: CC BY 4.0):

| Dosya | Link |
|---|---|
| `listings.csv.gz` | https://data.insideairbnb.com/turkey/marmara/istanbul/2026-09-25/data/listings.csv.gz |
| `calendar.csv.gz` | https://data.insideairbnb.com/turkey/marmara/istanbul/2026-09-25/data/calendar.csv.gz |
| `reviews.csv.gz` | https://data.insideairbnb.com/turkey/marmara/istanbul/2026-09-25/data/reviews.csv.gz |
| `neighbourhoods.csv` | https://data.insideairbnb.com/turkey/marmara/istanbul/2026-09-25/visualisations/neighbourhoods.csv |
| `neighbourhoods.geojson` | https://data.insideairbnb.com/turkey/marmara/istanbul/2026-09-25/visualisations/neighbourhoods.geojson |

Bu 5 dosyayı proje kök dizininde bir `data/` klasörüne koyun. Inside Airbnb eski snapshot'ları zamanla kaldırabilir; linkler çalışmazsa https://insideairbnb.com/get-the-data/ sayfasındaki güncel İstanbul verisini kullanın (sonuçlar biraz değişebilir).

Ön işlenmiş train/test verisi (`islenmis_veri/`) ve hazır çıktılar (`cikti/`) depoda bulunur; ham veri olmadan da sonuçlar incelenebilir.

## Kurulum
**Python 3.12 veya 3.13 gerekli** (paket sürümleri 3.11 ve altını desteklemiyor). Python 3.13 ile test edildi.

Windows (PowerShell, proje klasöründe):
```
py -3.13 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```
macOS / Linux:
```
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

## VS Code ile çalıştırma
1. VS Code'da **File → Open Folder** ile `airbnb-proje` klasörünü açın.
2. Python eklentisini (Microsoft) kurun.
3. Terminali açın (**Terminal → New Terminal**) ve yukarıdaki kurulum komutlarını çalıştırın.
4. **Ctrl+Shift+P → Python: Select Interpreter** ile `.venv` yorumlayıcısını seçin.
5. Aşağıdaki komutları terminalde sırayla çalıştırın. Kodların yolları göreli olduğu için hangi klasörden çalıştırdığınız fark etmez; yeter ki `data/` klasörü `src/` ile aynı yerde olsun.
6. Grafikler pencere açmaz, `out/fig/` klasörüne PNG olarak kaydedilir.

PowerShell betik çalıştırmayı engellerse: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

## Çalıştırma sırası (proje klasöründen)
| # | Komut | Ne yapar | Süre |
|---|---|---|---|
| 1 | `python src/kirlilik_envanteri.py` | Ham verideki problemleri ölçer | ~30 sn |
| 2 | `python src/deney1.py` | **Deney I**: ön işlemesiz baseline, test id'lerini kaydeder | ~15 sn |
| 3 | `python src/deney2.py` | **Deney II**: ön işlemeli model (ilk çalıştırmada reviews/calendar özetleri hesaplanır) | ~40 sn |
| 4 | `python src/ek_deneyler.py` | Adım adım katkı + normalizasyon / imputation / aykırı değer karşılaştırmaları | ~8 dk (iteratif imputation yavaş) |
| 5 | `python src/istatistik.py` | Tanımlayıcı istatistik, korelasyon, ki-kare, Cramér's V | ~20 sn |
| 6 | `python src/gorsellestirme.py` | Temel ve ileri grafikler (out/fig) | ~30 sn |
| 7 | `python src/benzerlik.py` | 12 benzerlik/uzaklık ölçümü, yakın-tekrar tespiti | ~1 dk |
| 8 | `python src/ayriklastirma_indirgeme.py` | Binning, ChiMerge, örnekleme, data cube, sıkıştırma | ~1 dk |
| 9 | `python src/ek_gorseller.py` | Star glyph, dimensional stacking, PCA önce/sonra, kovaryans, beş sayı özeti, ölçekleme etkisi, özellik sayısı | ~2 dk |
| 10 | `python src/katsayi_grafik.py` | Deney I ve II Elastic Net katsayı grafikleri | ~15 sn |
| 11 | `python src/ek_deney_d.py` | Ek deney E: eğitim örneklem oranı, SRSWOR vs stratified | ~1 dk |

2 numaralı adım 3 ve 4'ten önce çalışmalıdır (test id kontrolü için).

## Dosyalar
| Dosya | İçerik |
|---|---|
| `common.py` | Veri yolları, sabit model parametreleri, sızıntı sütun listesi, 80/20 ayrım, metrikler |
| `preprocess.py` | Tüm ön işleme fonksiyonları (parse, temizleme, bütünleştirme, özellik üretme, train filtresi) |
| `deney1.py`, `deney2.py`, `ek_deneyler.py` | Deneyler |
| `istatistik.py`, `gorsellestirme.py`, `benzerlik.py`, `ayriklastirma_indirgeme.py` | Analiz bölümleri |

## Sızıntı önleme kuralları
- Train-test ayrımı ham veride, her şeyden önce yapılır (`random_state=42`); test satırları iki deneyde birebir aynıdır.
- `price_quote_*` ve `estimated_revenue_l365d` hedefi sızdırdığı için iki deneyde de kullanılmaz.
- Imputer, scaler, one-hot, amenity sözlüğü, fazlalık analizi ve IQR sınırları yalnızca train'de öğrenilir (sklearn Pipeline).
- Tekrar ve aykırı kayıt silme yalnızca train'e uygulanır.

## Doğrulama
Zip temiz bir klasöre açılıp 11 kod README sırasıyla baştan çalıştırıldı: hepsi hatasız bitti, `out/` altındaki tüm metrikler ve tablolar `cikti/` klasöründeki teslim edilen sonuçlarla birebir aynı çıktı (aynı random_state = 42). Toplam süre yaklaşık 11 dakika. Tüm dosya okuma/yazma UTF-8; dosya yolları `os.path` ile kurulduğu için Windows'ta da çalışır.

`sunum/build_sunum.js` yalnızca sunumu yeniden üretmek içindir (Node.js + pptxgenjs gerekir); projeyi çalıştırmak için gerekmez.
