# Kirlilik envanteri – Inside Airbnb İstanbul (25 Eylül 2026)

Tüm sayılar ham dosyalardan ölçüldü (`src/kirlilik_envanteri.py`). Hiçbir yapay hata eklenmedi.

## Dosyalar
| Dosya | Satır | Sütun | Not |
|---|---|---|---|
| listings.csv.gz | 27.232 | 90 | Ana tablo |
| calendar.csv.gz | 9.939.684 | 5 | 27.232 ilan × 365 gün, fiyat sütunu YOK |
| reviews.csv.gz | 624.804 | 6 | 17.571 ilan, 2011-05-17 → 2026-09-28 |
| neighbourhoods.csv / .geojson | 39 | 2 | 39 ilçe, neighbourhood_group tamamen boş |

## listings.csv.gz – bulunan problemler (rubrik 3.1)
| Problem | Bulgu |
|---|---|
| Eksik değer (hedef) | price %9,8 boş (2.679 ilan) |
| Tamamen boş sütun | 14 sütun %100 boş: neighborhood_overview, host_since, host_response_time/rate, host_acceptance_rate, host_thumbnail_url, host_neighbourhood, host_total_listings_count, host_verifications, neighbourhood, neighbourhood_group_cleansed, bathrooms, calendar_updated, instant_bookable |
| Kısmi eksik | review_scores_* ve first/last_review %35,5; license %35; host_about %58,6; host_location %35,9; beds %1,5; has_availability %1,7 |
| Sabit sütun | scrape_id, source, has_availability (tek değer) |
| Metin formatlı sayı | price "$4,736.32" |
| Ölçü birimi tutarsızlığı | price "$" ile yazılı ama değerler TL ölçeğinde (medyan 3.710) |
| Aykırı değer | price: medyan 3.710, max 4.989.148, 43 ilan >100.000, çarpıklık 100,3. minimum_nights 1000'e kadar (14 ilan >365), maximum_nights 7000'e kadar |
| Hatalı / imkânsız giriş | 1.039 ilanda bedrooms=0, 241 ilanda bedrooms > accommodates, 58 ilanda beds > 16 |
| Tekrar kayıt | 5 birebir tekrar (id hariç), 283 aynı host+ad+koordinat, 1.107 aynı host+ad+oda tipi+kapasite, 5.807 aynı host+açıklama |
| Tutarsız kategori | host_location: "İstanbul, Turkey" / "Istanbul, Türkiye" / "İstanbul, Türkiye" / "Istanbul, Turkey" (aynı yer 4 yazım); license: "34-1476", "12-3456" (sahte örnek), "Exempt", "Non-real estate listing" |
| Serbest metin bilgisi | bathrooms_text: "1 shared bath", "Half-bath", "Private half-bath" → sayı + paylaşım bilgisi çıkarılmalı |
| Gürültülü metin | description'ların %38,6'sında HTML (<br />), %3'ünde emoji, %29'u Türkçe karakterli (TR/EN karışık) |
| Liste-string | amenities JSON listesi: 4.403 farklı değer, "Fast wifi – 56 Mbps" gibi aynı şeyin onlarca varyantı |
| Nadir kategori | property_type 88 kategori, onlarca tanesi 1 ilan |
| Fazlalık özellik | host_listings_count ~ calculated_host_listings_count (r=0,94); minimum_nights ailesinden 6, availability ailesinden 5 sütun |
| Gereksiz özellik | listing_url, picture_url, host_url, host_profile_url, host_picture_url, scrape_id, host_profile_id |
| **Veri sızıntısı** | price_quote_price_per_night = price (%100 aynı), price_quote_total_price, estimated_revenue_l365d (fiyattan türetilmiş) |
| Farklı türler | 61 sayısal sütun + kategorik, ikili (t/f), tarih, metin, JSON liste, koordinat |

## calendar.csv.gz
- 3.634 satırda minimum_nights > maximum_nights (mantıksal tutarsızlık)
- available t/f metin, tarih string

## reviews.csv.gz
- 33 boş yorum, 6.132 yorum 3 karakterden kısa
- 473 tekrar (aynı ilan + aynı kişi + aynı metin)
- %21'inde HTML (<br/>)

## Temiz çıkan kontroller (dürüstlük için sunumda belirtilecek)
- Tüm koordinatlar İstanbul sınırı içinde ve kendi ilçe poligonunda (geojson ile kontrol edildi)
- listings.number_of_reviews ile reviews dosyasından sayılan yorum sayısı birebir aynı
- first_review > last_review hatası yok, review skorları 0–5 aralığında
