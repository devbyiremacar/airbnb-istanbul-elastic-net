# Deney sonuçları – Elastic Net (alpha=0.01, l1_ratio=0.5), aynı 4.911 test ilanı

## Deney I vs Deney II
| Ölçüt | Deney I (ön işlemesiz) | Deney II (ön işlemeli) | Değişim |
|---|---|---|---|
| MAE (TL) | 3.699 | 2.430 | %34 daha iyi |
| Medyan mutlak hata (TL) | 2.382 | 971 | %59 daha iyi |
| RMSE (TL) | 9.372 | 9.190 | %2 daha iyi |
| R² | 0,046 | 0,082 | +0,036 |
| R² (log fiyat) | −1,29 | 0,50 | büyük iyileşme |
| Negatif fiyat tahmini | 60 | 0 | |
| Eğitim süresi | 7,4 sn (yakınsamadı) | 0,9 sn | |
| Eğitim kaydı | 19.642 | 18.827 | 4 birebir + 92 yakın tekrar, 719 aykırı (yalnızca train'den) |
| Model girdisi özellik | 58 ham sayısal | 117 → 171 (one-hot sonrası), 91 katsayı L1 ile 0 | |

**Neden R² ve RMSE az değişti?** Test setinde 417.277 TL'lik ilan dahil aşırı uç fiyatlar var ve kurallar gereği test satırları silinmiyor. Test hatalarının karesinin %77–87'si yalnızca en pahalı %1'lik test ilanlarından geliyor. Bu yüzden RMSE ve R² neredeyse sadece bu birkaç ilanı ölçüyor. Tipik ilanı ölçen MAE, medyan hata ve log-R² ise belirgin şekilde iyileşti.

## Adım adım katkı
| # | Adım | MAE | Medyan AE | R² | R² (log) |
|---|---|---|---|---|---|
| 1 | Orijinal (Deney I) | 3.699 | 2.382 | 0,046 | −1,29 |
| 2 | + Temizleme ve özellik çıkarımı | 2.476 | 1.249 | 0,112 | −0,55 |
| 3 | + Z-score normalizasyon | 2.486 | 1.248 | 0,109 | −0,57 |
| 4 | + Hedefe log dönüşümü | 2.435 | 972 | 0,082 | 0,50 |
| 5 | + Veri bütünleştirme (reviews, calendar) | 2.430 | 971 | 0,082 | 0,50 |
| 6 | + Özellik seçimi = **Deney II** | 2.430 | 971 | 0,082 | 0,50 |
| 7 | + PCA (%95 varyans, 82 bileşen) | 2.476 | 1.012 | 0,073 | 0,47 |

## Normalizasyon karşılaştırması (Deney II hattı içinde)
| Yöntem | MAE | R² (log) |
|---|---|---|
| Yok | 2.429 | 0,493 |
| Min-Max | 2.545 | 0,464 |
| Z-score | 2.430 | 0,498 |
| Decimal scaling | 2.868 | 0,330 |
| MAD tabanlı | 2.423 | 0,500 |

## Eksik değer doldurma karşılaştırması
| Yöntem | MAE | R² (log) | Süre |
|---|---|---|---|
| Sabit (0) | 2.444 | 0,493 | 0,2 sn |
| Ortalama | 2.430 | 0,498 | 0,2 sn |
| Medyan | 2.430 | 0,498 | 0,3 sn |
| KNN (k=5) | 2.429 | 0,497 | 34 sn |
| İteratif (tahmin tabanlı) | 2.445 | 0,496 | 177 sn |

## Aykırı değer yöntemi karşılaştırması (yalnızca train'e uygulanır)
| Yöntem | Silinen train | MAE | R² (log) |
|---|---|---|---|
| Yok | 0 | 2.419 | 0,514 |
| IQR | 719 | 2.430 | 0,498 |
| Z-score (|z|>3) | 173 | 2.422 | 0,508 |
| Kümeleme tabanlı (k-means, en uzak %3) | 587 | 2.438 | 0,501 |

Not: Aykırı değer silmek train'i "temiz", testi "kirli" bırakıyor. Model uç fiyatları hiç görmediği için testteki uç ilanlarda daha çok hata yapıyor. Bu yüzden silme yerine winsorizing (kırpma) ek deney olarak denenecek.
