const pptxgen = require('pptxgenjs');
const path = require('path');
const { applyTheme } = require(process.env.SKILL + '/scripts/apply_theme.js');
const FIG = '/home/user/proj/out/fig/';

const THEME = {
  name: 'Bogaz', headFontFace: 'Cambria', bodyFontFace: 'Calibri',
  colors: { dk1: '1A1F36', lt1: 'FFFFFF', dk2: '1E2761', lt2: 'EEF2FA', accent1: '257DE0', accent2: 'F47230',
            accent3: '00B894', accent4: 'F2A600', accent5: '6A4CE2', accent6: 'EC4647', hlink: '257DE0', folHlink: '6A4CE2' },
};
const HX = THEME.colors;
const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = 'Veri Madenciliği Projesi: Inside Airbnb İstanbul';
const C = pres.SchemeColor;
const W = 13.333, H = 7.5, M = 0.6;

pres.defineSlideMaster({ title: 'TITLE', background: { color: HX.dk2 },
  objects: [{ placeholder: { options: { name: 'title', type: 'title', x: M, y: 2.2, w: W - 2 * M, h: 1.6, fontSize: 40, bold: true, color: C.background1, fontFace: THEME.headFontFace, valign: 'bottom' }, text: '' } },
            { placeholder: { options: { name: 'body', type: 'body', x: M, y: 4.0, w: W - 2 * M, h: 2.2, fontSize: 18, color: 'CADCFC', valign: 'top' }, text: '' } }] });
pres.defineSlideMaster({ title: 'SECTION', background: { color: HX.dk2 },
  objects: [{ placeholder: { options: { name: 'title', type: 'title', x: M, y: 2.0, w: W - 2 * M, h: 1.7, fontSize: 40, bold: true, color: C.background1, fontFace: THEME.headFontFace, valign: 'bottom' }, text: '' } },
            { placeholder: { options: { name: 'body', type: 'body', x: M, y: 3.85, w: W - 2 * M, h: 1.0, fontSize: 18, color: 'CADCFC', valign: 'top' }, text: '' } }],
  slideNumber: { x: W - 1.0, y: H - 0.5, w: 0.6, h: 0.3, fontSize: 10, color: 'CADCFC' } });
pres.defineSlideMaster({ title: 'CONTENT', background: { color: HX.lt1 },
  objects: [{ placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.35, w: W - 2 * M, h: 0.8, fontSize: 30, bold: true, color: C.text2, fontFace: THEME.headFontFace, valign: 'middle' }, text: '' } },
            { text: { text: 'Inside Airbnb İstanbul · Elastic Net Regresyon', options: { x: M, y: H - 0.45, w: 6, h: 0.3, fontSize: 10, color: '8A90A6' } } }],
  slideNumber: { x: W - 1.0, y: H - 0.45, w: 0.5, h: 0.3, fontSize: 10, color: '8A90A6' } });

let sec = '';
const section = (t, sub) => { sec = t; pres.addSection({ title: t }); const s = pres.addSlide({ masterName: 'SECTION', sectionTitle: t });
  s.addText(t, { placeholder: 'title' }); if (sub) s.addText(sub, { placeholder: 'body' }); return s; };
const content = (title) => { const s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: sec }); s.addText(title, { placeholder: 'title' }); return s; };
const txt = (s, items, o) => {
  const runs = items.map((t, i) => {
    const last = i === items.length - 1;
    if (typeof t === 'string') return { text: t, options: { bullet: true, breakLine: !last, paraSpaceAfter: 6 } };
    return { text: t.text, options: Object.assign({ bullet: t.b !== false, breakLine: !last, paraSpaceAfter: 6 }, t.o || {}) };
  });
  s.addText(runs, Object.assign({ isTextBox: true, fontSize: 15, color: C.text1, valign: 'top', margin: 0.05 }, o));
};
const img = (s, f, x, y, w, h, name) => s.addImage({ path: FIG + f + '.png', x, y, w, h, sizing: { type: 'contain', w, h }, altText: name || f, objectName: name || f });
const card = (s, x, y, w, h, big, small, col) => {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.12, objectName: 'kart' });
  s.addText(big, { isTextBox: true, x: x + 0.15, y: y + 0.1, w: w - 0.3, h: h * 0.55, fontSize: 30, bold: true, color: col || C.accent1, fontFace: THEME.headFontFace, valign: 'bottom', margin: 0 });
  s.addText(small, { isTextBox: true, x: x + 0.15, y: y + h * 0.62, w: w - 0.3, h: h * 0.34, fontSize: 12, color: C.text1, valign: 'top', margin: 0 });
};
const table = (s, rows, o) => {
  const head = rows[0].map(t => ({ text: t, options: { bold: true, color: 'FFFFFF', fill: { color: HX.dk2 } } }));
  const body = rows.slice(1).map((r, i) => r.map(t => ({ text: String(t), options: { fill: { color: i % 2 ? 'FFFFFF' : HX.lt2 } } })));
  s.addTable([head, ...body], Object.assign({ x: M, y: 1.35, w: W - 2 * M, fontSize: 12, color: HX.dk1, border: { type: 'solid', pt: 0.5, color: 'D5DAE8' }, margin: 0.06, fontFace: 'Calibri' }, o));
};
const chartBase = { catAxisLabelColor: '555B70', valAxisLabelColor: '555B70', catAxisLabelFontFace: '+mn-lt', valAxisLabelFontFace: '+mn-lt',
  dataLabelFontFace: '+mn-lt', titleFontFace: '+mn-lt', legendFontFace: '+mn-lt', valGridLine: { color: 'E6E6E6', size: 0.75 }, catGridLine: { style: 'none' },
  dataLabelColor: HX.dk1, titleColor: HX.dk1, titleFontSize: 14, catAxisLabelFontSize: 12, valAxisLabelFontSize: 11, dataLabelFontSize: 11 };

// ================= 1. BAŞLIK =================
sec = 'Giriş'; pres.addSection({ title: sec });
let s = pres.addSlide({ masterName: 'TITLE', sectionTitle: sec });
s.addText('İstanbul Airbnb Fiyat Tahmini: Veri Ön İşlemenin Elastic Net Performansına Etkisi', { placeholder: 'title' });
s.addText('Veri Madenciliği Dersi Proje Ödevi · 2026–2027 Güz\n[Ad Soyad] · [Öğrenci No]\nDers sorumlusu: Dr. Öğr. Üyesi Bahar Milani · Bandırma Onyedi Eylül Üniversitesi', { placeholder: 'body' });

// ================= 2. PROBLEM VE AMAÇ =================
s = content('Problem tanımı ve projenin amacı');
txt(s, [{ text: 'Problem', b: false, o: { bold: true, color: C.accent1, fontSize: 18 } },
  'İstanbul\'daki bir Airbnb ilanının gecelik fiyatını ilan özelliklerinden tahmin etmek (regresyon)',
  'Hedef değişken: price (TL). Girdi: konum, kapasite, oda tipi, olanaklar, yorumlar, takvim',
  { text: 'Amaç', b: false, o: { bold: true, color: C.accent1, fontSize: 18 } },
  'Gerçek ve çok kirli bir veri setinde ön işleme yöntemlerini uygulamak',
  'Aynı model ve parametrelerle Deney I (ön işlemesiz) ve Deney II (ön işlemeli) sonuçlarını karşılaştırmak',
  'Her yöntemin katkısını ek deneylerle ayrı ayrı ölçmek'], { x: M, y: 1.4, w: 7.2, h: 5.4 });
card(s, 8.4, 1.5, 4.3, 1.5, 'Regresyon', 'Problem türü', C.accent1);
card(s, 8.4, 3.2, 4.3, 1.5, 'Elastic Net', 'Algoritma (L1 + L2 cezalı doğrusal model)', C.accent2);
card(s, 8.4, 4.9, 4.3, 1.5, 'MAE · RMSE · R²', 'Performans ölçütleri (rubrik 7.3)', C.accent3);

// ================= 3. VERİ KAYNAĞI =================
s = content('Veri setinin kaynağı ve genel özellikleri');
table(s, [['Dosya', 'Satır', 'Sütun', 'İçerik'],
  ['listings.csv.gz', '27.232', '90', 'Ana tablo: ilan, host, konum, fiyat, puanlar'],
  ['calendar.csv.gz', '9.939.684', '5', '27.232 ilan × 365 gün müsaitlik ve gece kuralları'],
  ['reviews.csv.gz', '624.804', '6', '17.571 ilan için 2011–2026 yorum metinleri'],
  ['neighbourhoods.csv / .geojson', '39', '2', '39 ilçe adı ve sınır poligonları']], { w: 8.0, colW: [2.6, 1.2, 0.8, 3.4] });
txt(s, ['Kaynak: insideairbnb.com/get-the-data', 'Istanbul, Marmara, Turkey', 'Snapshot: 25 Eylül 2026', 'Lisans: Creative Commons CC BY 4.0',
  'Dört dosya id / listing_id ve ilçe adı üzerinden birleştirildi'], { x: 9.0, y: 1.4, w: 3.8, h: 3.2, fontSize: 14 });
card(s, M, 4.6, 3.8, 1.9, '~120 MB', 'Toplam sıkıştırılmış ham veri', C.accent1);
card(s, 4.7, 4.6, 3.8, 1.9, '7 tür', 'Sayısal, kategorik, ikili, sıralı, tarih, metin, liste', C.accent2);
card(s, 8.8, 4.6, 3.9, 1.9, '4 kaynak', 'Çoklu kaynak: veri bütünleştirme gerekli', C.accent3);

// ================= 4. PROBLEMLER =================
s = content('Veri setindeki mevcut problemler (1/2)');
table(s, [['Problem (rubrik 3.1)', 'Ham veride ölçülen bulgu'],
  ['Eksik değer', 'price %9,8 boş; 14 sütun %100 boş; review_scores_* %35,5 boş'],
  ['Metin formatlı sayı / birim', 'price "$4,736.32": "$" işareti var ama değerler TL ölçeğinde'],
  ['Aykırı değer', 'Fiyat medyanı 3.710 TL, en yüksek 4.989.148 TL, çarpıklık 100,3; minimum_nights 1000'],
  ['Hatalı giriş', '241 ilanda bedrooms > accommodates; bedrooms 50, beds 67 gibi değerler'],
  ['Tekrar kayıt', '5 birebir tekrar, 283 aynı host + ad + koordinat; 8.481 neredeyse aynı açıklama'],
  ['Tutarsız veri', 'host_location 4 yazım: "İstanbul, Turkey", "Istanbul, Türkiye"...; calendar\'da 3.634 gün min > max gece'],
  ['Gürültülü veri', 'Açıklamaların %38,6\'sında HTML, %3\'ünde emoji; yorumların %21\'inde <br/>']], { colW: [3.4, 8.7], fontSize: 15, h: 5.2 });
s = content('Veri setindeki mevcut problemler (2/2)');
table(s, [['Problem (rubrik 3.1)', 'Ham veride ölçülen bulgu'],
  ['Gereksiz özellik', '10 URL / ID sütunu, 3 sabit sütun (scrape_id, source, has_availability)'],
  ['Fazlalık özellik', 'host_listings_count ~ calculated_host_listings_count (r = 0,94); 6 minimum_nights türevi'],
  ['Yüksek boyut', 'amenities\'te 4.403 farklı değer ("Fast wifi – 56 Mbps" gibi varyantlar)'],
  ['Nadir kategori', 'property_type 88 kategori, onlarca kategori tek ilan'],
  ['Farklı ölçekler', 'Fiyat binler, puan 0–5, koordinat 28–41, gün 0–365'],
  ['Çoklu kaynak', 'listings + calendar + reviews + geojson']], { colW: [3.4, 8.7], h: 3.6 });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 5.25, w: W - 2 * M, h: 1.4, fill: { color: 'FDEDE4' }, line: { color: 'FDEDE4' }, rectRadius: 0.1, objectName: 'sizinti_kutusu' });
s.addText([{ text: 'Veri sızıntısı bulundu: ', options: { bold: true, color: C.accent2 } },
  { text: 'price_quote_price_per_night sütunu fiyatın %100 aynısı, estimated_revenue_l365d fiyattan türetilmiş. Modelde kalsalardı R² yapay olarak ~1 olurdu. İki deneyde de çıkarıldı (rubrik 6.3).' }],
  { isTextBox: true, x: M + 0.25, y: 5.35, w: W - 2 * M - 0.5, h: 1.2, fontSize: 15, color: C.text1, valign: 'middle', margin: 0 });

// ================= 5. İSTATİSTİK =================
section('İstatistiksel analiz', 'Veri türleri, merkezi eğilim, dağılım, korelasyon, ki-kare ve Cramér\'s V');
s = content('Veri türlerinin belirlenmesi');
s.addChart(pres.charts.BAR, [{ name: 'Sütun sayısı', labels: ['Sayısal (oran)', 'Tamamen boş', 'Nominal (ID/URL)', 'Nominal (kategorik)', 'Sayısal (0-5 ölçek)', 'Tarih', 'İkili (t/f)', 'Metin', 'Küme (liste)'], values: [36, 13, 10, 10, 7, 6, 4, 3, 1] }],
  Object.assign({}, chartBase, { x: M, y: 1.3, w: 7.4, h: 5.5, barDir: 'bar', chartColors: [HX.accent1], showValue: true, dataLabelPosition: 'outEnd', showLegend: false, showTitle: true, title: 'listings.csv.gz: 90 sütunun türleri', catAxisOrientation: 'maxMin', barGapWidthPct: 60 }));
txt(s, ['Tek veri setinde 7 farklı öznitelik türü var', 'İkili sütunlar asimetrik (amenities) ve simetrik (t/f) olarak ayrıldı',
  'review_scores_* sıralı ölçek gibi davranıyor (0–5)', '13 sütun tamamen boş: bilgi yok, doğrudan çıkarılır',
  'Tür bilgisi benzerlik ölçüsü seçimini belirledi (Jaccard, Gower, sıralı uzaklık)'], { x: 8.3, y: 1.5, w: 4.4, h: 5.2 });

s = content('Merkezi eğilim ve dağılım ölçüleri');
table(s, [['Özellik', 'Ortalama', '%5 kırpılmış', 'Medyan', 'Mod', 'Std', 'MAD', 'Q1', 'Q3', 'IQR', 'Max', 'Çarpıklık'],
  ['price (TL)', '6.022', '4.407', '3.710', '3.000', '38.240', '4.445', '2.303', '6.075', '3.772', '4.989.148', '100,3'],
  ['accommodates', '3,52', '3,30', '3', '2', '2,17', '1,57', '2', '4', '2', '16', '2,25'],
  ['bedrooms', '1,48', '1,35', '1', '1', '1,42', '0,73', '1', '2', '1', '50', '14,5'],
  ['minimum_nights', '40,8', '36,6', '2', '1', '58,3', '48,9', '1', '100', '99', '1.000', '2,83'],
  ['number_of_reviews', '22,9', '14,7', '3', '0', '50,4', '29,3', '0', '22', '22', '1.862', '5,88'],
  ['review_scores_rating', '4,58', '4,69', '4,79', '5', '0,68', '0,41', '4,50', '4,97', '0,47', '5', '−3,39']], { fontSize: 12, colW: [2.1, 0.95, 1.1, 0.85, 0.75, 0.95, 0.85, 0.75, 0.8, 0.75, 1.15, 1.05] });
txt(s, ['Fiyatın ortalaması (6.022) medyanın (3.710) çok üstünde: birkaç uç ilan ortalamayı çekiyor. %5 kırpılmış ortalama 4.407\'ye düşüyor.',
  'Yorum sayısına göre ağırlıklı ortalama fiyat 5.548 TL: çok yorum alan ilanlar ortalamadan biraz ucuz.',
  'minimum_nights\'ta Q3 = 100: ilanların dörtte biri uzun dönem kiralık, kısa dönem fiyatıyla karışıyor.'], { x: M, y: 4.55, w: W - 2 * M, h: 2.2, fontSize: 14 });

s = content('Beş sayı özeti, normallik ve aykırı değer');
table(s, [['Özellik', 'Min', 'Q1', 'Medyan', 'Q3', 'Max', 'IQR aykırı'],
  ['price (TL)', '78,6', '2.303', '3.710', '6.075', '4.989.148', '1.656'],
  ['accommodates', '1', '2', '3', '4', '16', '1.343'],
  ['bedrooms', '0', '1', '1', '2', '50', '833'],
  ['beds', '1', '1', '2', '3', '67', '578'],
  ['minimum_nights', '1', '1', '2', '100', '1.000', '252'],
  ['number_of_reviews', '0', '0', '3', '22', '1.862', '3.470'],
  ['review_scores_rating', '0', '4,50', '4,79', '4,97', '5', '1.279']], { w: 7.6, colW: [2.2, 0.8, 0.85, 0.95, 0.85, 1.15, 0.8], fontSize: 13 });
txt(s, ['Beş sayı özeti: Min, Q1, Medyan, Q3, Max. Boxplot\'un sayısal karşılığı', 'Aykırı sınırı: Q1 − 1,5·IQR ve Q3 + 1,5·IQR', 'Fiyatta max/medyan oranı 1.345: aşırı sağa çarpık', 'review_scores_rating sola çarpık: puanların çoğu 4,5–5 arasında, düşük puanlar aykırı görünüyor ama gerçek değerler (silinmedi)', 'D\'Agostino normallik testi tüm özelliklerde normalliği reddediyor (p < 0,001)'], { x: 8.5, y: 1.4, w: 4.2, h: 5.4, fontSize: 14 });

s = content('Çarpıklık ve normal dağılım analizi');
img(s, '03_qq_quantile', M, 1.3, 8.6, 2.4);
img(s, '01_histogram_fiyat_once_sonra', M, 3.85, 8.6, 2.9);
card(s, 9.6, 1.4, 3.1, 1.6, '100,3', 'Ham fiyat çarpıklığı', C.accent6);
card(s, 9.6, 3.2, 3.1, 1.6, '0,17', 'log(1+fiyat) çarpıklığı', C.accent3);
txt(s, ['D\'Agostino testi iki durumda da normalliği reddediyor (p < 0,001), ama log dönüşümüyle dağılım simetrik hale geliyor', 'Karar: hedefe log dönüşümü'], { x: 9.6, y: 5.0, w: 3.2, h: 1.9, fontSize: 13 });

s = content('Korelasyon, ki-kare ve Cramér\'s V analizi');
table(s, [['Fiyat ile', 'Pearson', 'Spearman'], ['accommodates', '0,093', '0,518'], ['bedrooms', '0,066', '0,390'], ['beds', '0,061', '0,375'], ['minimum_nights', '−0,004', '−0,340'], ['calc. host listings', '0,004', '0,290'], ['review_scores_rating', '0,014', '0,174']], { w: 5.6, colW: [2.6, 1.5, 1.5], fontSize: 13 });
table(s, [['Değişken çifti', 'χ²', 'p', 'Cramér\'s V'], ['fiyat dilimi × oda tipi', '3.081', '< 0,001', '0,205'], ['oda tipi × superhost', '1.097', '< 0,001', '0,201'], ['oda tipi × ilçe', '2.674', '< 0,001', '0,181'], ['fiyat dilimi × ilçe', '2.083', '< 0,001', '0,168'], ['lisans eksik × oda tipi', '562', '< 0,001', '0,144'], ['superhost × kimlik doğrulama', '5,7', '0,017', '0,015']], { x: 6.6, w: 6.1, colW: [2.9, 0.9, 1.1, 1.2], fontSize: 13 });
txt(s, ['Pearson ile Spearman arasındaki büyük fark (0,09 → 0,52) aykırı fiyatların doğrusal ilişkiyi gizlediğini gösteriyor. Bu bulgu aykırı değer işlemi ve log dönüşümü kararını destekledi.',
  'En yüksek özellik korelasyonu bedrooms ~ beds (0,77): fazlalık adayı. Kategorik ilişkiler anlamlı ama zayıf-orta (V ≈ 0,15–0,21).'], { x: M, y: 4.95, w: W - 2 * M, h: 1.9, fontSize: 14 });

s = content('Kovaryans analizi');
img(s, '33_kovaryans', M, 1.25, 8.6, 3.6);
txt(s, ['Kovaryans iki değişkenin birlikte nasıl değiştiğini gösterir ama birime bağlıdır: fiyatın varyansı 1,46·10⁹ TL² iken puanınki 0,47', 'Bu yüzden kovaryans değerleri değişkenler arasında karşılaştırılamaz; korelasyon kovaryansın standartlaştırılmış halidir (r = cov / (σx·σy))', 'Kovaryans tabanlı fazlalık analizi için önce ölçekleme gerekir; ölçeklenmiş veride kovaryans matrisi korelasyon matrisine eşittir'], { x: M, y: 5.0, w: W - 2 * M, h: 1.9, fontSize: 14 });
card(s, 9.5, 1.4, 3.2, 1.6, '1,46·10⁹', 'Fiyatın varyansı (TL²)', C.accent6);
card(s, 9.5, 3.2, 3.2, 1.6, '0,47', 'Puanın varyansı', C.accent1);

// ================= 6. GÖRSELLEŞTİRME =================
section('Veri görselleştirme', '8 temel yöntem ve 10 ileri düzey yöntem');
s = content('Eksik değerlerin incelenmesi');
img(s, '04_eksik_deger_bar', M, 1.25, 5.6, 5.6);
img(s, '05_eksik_deger_heatmap', 6.4, 1.3, 6.3, 3.4);
txt(s, ['Kırmızı: tamamen boş 14 sütun (Inside Airbnb bu snapshot\'ta host_since, host_response_rate gibi alanları yayınlamamış)', 'Heatmap\'te review_scores_* ve first/last_review satırları birlikte boş: eksiklik rastgele değil, yorumsuz ilanlardan geliyor (MNAR). Bu yüzden "yorum var mı" göstergesi eklendi.'], { x: 6.4, y: 4.85, w: 6.3, h: 2.0, fontSize: 13 });

s = content('Veri görselleştirme: histogramlar');
img(s, '38_histogramlar', M, 1.25, W - 2 * M, 4.5);
txt(s, ['Sekiz sayısal özelliğin hepsi sağa çarpık (puan hariç): az sayıda çok büyük değer var', 'availability_365 iki uçta yığılıyor: neredeyse hep müsait ya da hep dolu ilanlar', 'Bu dağılımlar log dönüşümü, ölçekleme ve aykırı değer kararlarının temelini oluşturdu'], { x: M, y: 5.85, w: W - 2 * M, h: 1.1, fontSize: 13 });

s = content('Veri görselleştirme: boxplot');
img(s, '34_bes_sayi_ozeti', M, 1.25, W - 2 * M, 3.9);
txt(s, ['Her kutu Q1–Q3 aralığını, kalın çizgi medyanı, bıyıklar 1,5·IQR sınırını gösteriyor', 'Kırmızı noktalar aykırı değerler: bedrooms 50, beds 67, minimum_nights 1.000 gibi hatalı ya da uç girişler', 'Ölçekler çok farklı (1–16, 0–1.862): normalizasyon gerekli'], { x: M, y: 5.3, w: W - 2 * M, h: 1.6, fontSize: 14 });

s = content('Veri görselleştirme: Q-Q grafikleri (normal dağılım analizi)');
img(s, '03a_qq', M, 1.3, 8.0, 4.1);
txt(s, ['Noktalar çizgi üzerindeyse dağılım normale yakındır', 'Ham fiyat: noktalar sağ uçta çizgiden dikey kopuyor, ağır kuyruk (r ≈ 0,2)', 'log(1+fiyat): noktalar çizgiye oturuyor (r = 0,99); sadece uçlarda hafif sapma', 'Sonuç: hedefe log dönüşümü uygulandı'], { x: 8.9, y: 1.4, w: 3.8, h: 5.4 });

s = content('Veri görselleştirme: quantile plot');
img(s, '03b_quantile', M, 1.3, 5.6, 5.4);
txt(s, ['x ekseni f-değeri: verinin yüzde kaçının o değerin altında olduğu (f = (i − 0,5) / n)', 'Kesikli çizgiler Q1, medyan ve Q3', 'Eğri %90\'dan sonra dikleşiyor: en pahalı %10\'luk dilim diğerlerinden çok ayrık', 'Temiz train verisinde bile fiyat yavaş artıp sonda patlıyor; uç değerler hâlâ etkili'], { x: 6.6, y: 1.4, w: 6.1, h: 5.4 });

s = content('Veri görselleştirme: scatter plot matrix');
img(s, '07_scatter_matrix', M, 1.2, 5.7, 5.7);
txt(s, ['Köşegen: her özelliğin histogramı', 'Köşegen dışı: her özellik çiftinin scatter grafiği (1.500 rastgele ilan)', 'log fiyat ile accommodates, bedrooms ve beds arasında pozitif ilişki', 'bedrooms ile beds güçlü ilişkili (r = 0,77): fazlalık adayı', 'review_scores_rating ve availability_365 ile fiyat arasında belirgin ilişki yok'], { x: 6.7, y: 1.4, w: 6.0, h: 5.4 });

s = content('Veri görselleştirme: bar chart, oda tipi ve ilçeye göre fiyat');
img(s, '08_bar_oda_ilce', M, 1.3, W - 2 * M, 3.9);
txt(s, ['Solda: ilanların %67\'si bütün ev/daire, %31\'i özel oda; otel ve paylaşımlı oda çok az (kategori dengesizliği)', 'Sağda: medyan fiyatı en yüksek 20 ilçe. Pahalı ilçeler yalnızca merkezde değil (Şile, Bağcılar): konum etkisi doğrusal değil, bu yüzden ilçe one-hot ve uzaklık özelliği birlikte kullanıldı'], { x: M, y: 5.35, w: W - 2 * M, h: 1.5, fontSize: 14 });

s = content('Tree-Map ve hiyerarşik görselleştirme');
img(s, '12_treemap', M, 1.3, 7.4, 3.9); img(s, '13_hiyerarsi_sunburst', 8.2, 1.2, 4.5, 4.5);
txt(s, ['Tree-Map: alan = ilan sayısı, renk = medyan fiyat. Beyoğlu ilanların %27\'sini barındırıyor; Şile ve Bağcılar az ilanlı ama pahalı', 'Sunburst: kavram hiyerarşisi İstanbul → Yaka → İlçe. İlanların %81\'i Avrupa yakasında'], { x: M, y: 5.45, w: W - 2 * M, h: 1.4, fontSize: 14 });

s = content('Tag Cloud: yorum metinleri');
img(s, '11_tag_cloud', M, 1.3, W - 2 * M, 4.3);
txt(s, ['80.000 yorumluk SRSWOR örneklemi; HTML ve emoji temizlendikten sonra durak kelimeler çıkarıldı', 'İngilizce yorumlarda "clean, location, host", Türkçe yorumlarda "temiz, ev sahibi, güzel" öne çıkıyor: misafirler için temizlik ve konum belirleyici', 'Türkçe bulutta "die, wohnung" gibi Almanca kelimeler var: Türkçe karakter ile dil tespiti gürültülü (ü harfi Almancada da var). Bu bir veri problemi olarak raporlandı'], { x: M, y: 5.6, w: W - 2 * M, h: 1.4, fontSize: 13 });

s = content('Social Network: çok ilanlı host\'lar ve ilçeler');
img(s, '14_social_network', M, 1.2, 7.4, 5.7);
txt(s, ['İki parçalı graf: turuncu düğüm = en çok ilanı olan 25 host, mavi düğüm = ilçe', 'Kenar kalınlığı = o host\'un o ilçedeki ilan sayısı', 'Profesyonel işletmeciler Beyoğlu, Şişli ve Fatih çevresinde kümeleniyor', 'calculated_host_listings_count özelliğinin neden önemli olduğunu ve şablon açıklamaların (yakın-tekrar) kaynağını gösteriyor'], { x: 8.3, y: 1.5, w: 4.4, h: 5.3 });

s = content('Pixel-oriented görselleştirme: takvim müsaitliği');
img(s, '15_pixel_calendar', M, 1.25, 8.4, 3.9);
txt(s, ['calendar.csv.gz\'den 300 ilanın 365 günü: her piksel bir gün', 'Üstteki ilanlar neredeyse tüm yıl dolu ya da kapalı', 'Haziran–Temmuz\'da dikey kırılmalar: host\'ların yaz için takvimi farklı açtığını gösteriyor', 'Bu bulgu cal_summer_avail özelliğine dönüştürüldü'], { x: 9.2, y: 1.4, w: 3.6, h: 5.4, fontSize: 14 });
img(s, '16_parallel_coordinates', M, 5.25, 4.6, 1.75);
txt(s, ['Parallel coordinates (sol altta): pahalı ilanlar (kırmızı) kapasite, yatak odası ve yatak eksenlerinde yukarıda'], { x: 5.4, y: 5.4, w: 3.6, h: 1.5, fontSize: 12 });

s = content('Coğrafi projeksiyon');
img(s, '17_harita', M, 1.25, 8.0, 5.6);
txt(s, ['neighbourhoods.geojson poligonları üzerinde ilçe medyan fiyatı (log renk ölçeği) ve 4.000 ilanın konumu', 'Tüm koordinatlar kendi ilçe poligonunun içinde: koordinat hatası yok (kontrol edildi, temiz çıktı)', 'Fiyat merkezden uzaklıkla tek yönlü değişmiyor; bu yüzden Taksim\'e uzaklık özelliği eklendi'], { x: 8.9, y: 1.4, w: 3.8, h: 5.4 });

s = content('İleri düzey görselleştirme: dimensional stacking');
img(s, '30_dimensional_stacking', M, 1.2, 6.9, 5.7);
txt(s, ['Dört boyut tek ızgarada: dış eksenler oda tipi × yaka, iç eksenler kapasite × yorum puanı', 'Her hücre o kombinasyonun medyan fiyatı', 'Kapasite arttıkça fiyat her blokta artıyor; puan etkisi daha zayıf', 'Anadolu\'daki büyük ve yüksek puanlı daireler Avrupa\'dakilerden pahalı: yaka ile kapasite etkileşiyor', 'Az ilanlı hücreler (özel oda, 7+ kişi) gürültülü: örnek sayısı küçük'], { x: 7.8, y: 1.4, w: 4.9, h: 5.4, fontSize: 14 });

s = content('İleri düzey görselleştirme: icon-based (star glyph)');
img(s, '29_star_glyph', M, 1.2, 7.4, 5.7);
txt(s, ['Her ilçe bir yıldız: 7 kol 7 özelliğin ilçe medyanı (min-max ölçekli)', 'Renk koyulaştıkça ilçenin medyan fiyatı artıyor', 'Şile: büyük, olanaklı ama merkeze uzak (en pahalı ilçe, 5.000 TL)', 'Beyoğlu ve Fatih: merkeze yakın, küçük daireler', 'Esenyurt ve Kağıthane: bu 12 ilçe içinde en ucuz olanlar (≈2.600–2.700 TL)'], { x: 8.2, y: 1.4, w: 4.5, h: 5.4, fontSize: 14 });

// ================= 7. BENZERLİK =================
section('Benzerlik ve uzaklık ölçümleri', '12 ölçüm, aynı 10 ilan üzerinde karşılaştırma');
s = content('Benzerlik ve uzaklık matrisleri');
img(s, '25_benzerlik_matrisleri', M, 1.2, 7.0, 5.7);
table(s, [['Veri türü', 'Ölçüm'], ['Sayısal (z-score)', 'Öklid, Manhattan, Minkowski p=3, Supremum'], ['t/f sütunları', 'Simetrik ikili, Hamming'], ['amenities (multi-hot)', 'SMC, Jaccard, asimetrik ikili'], ['Puan ve kapasite seviyesi', 'Sıralı veri uzaklığı'], ['Açıklama metni', 'Kosinüs (TF-IDF)'], ['Karma tür', 'Gower']], { x: 7.8, y: 1.3, w: 4.9, colW: [2.0, 2.9], fontSize: 12 });
txt(s, ['Veri matrisi: 10 ilan × 8 sayısal özellik', 'L10 tüm Minkowski ailesinde uzak: 16 kişilik büyük bir villa'], { x: 7.8, y: 4.95, w: 4.9, h: 1.9, fontSize: 13 });

s = content('Benzerlik ölçümlerinin karşılaştırılması');
card(s, M, 1.4, 2.9, 1.6, '0,98–1,00', 'Öklid ile Manhattan, Minkowski ve Supremum sıralama uyumu (Spearman)', C.accent1);
card(s, 3.7, 1.4, 2.9, 1.6, '0,52', 'Ölçekleme öncesi ve sonrası Öklid sıralama uyumu', C.accent2);
card(s, 6.8, 1.4, 2.9, 1.6, '4 / 10', 'Ölçeklemeden sonra en yakın komşusu değişen ilan', C.accent6);
card(s, 9.9, 1.4, 2.8, 1.6, '0,55 → 0,41', 'amenities: SMC → Jaccard ortalama benzerlik', C.accent3);
img(s, '26_near_duplicate', M, 3.25, 6.2, 2.9);
txt(s, ['Minkowski ailesi bu veride hemen hemen aynı sıralamayı veriyor; asıl fark ölçeklemeden geliyor', 'SMC "ikisinde de yok" eşleşmelerini benzerlik sayıyor; amenities asimetrik olduğu için Jaccard daha doğru', 'Kosinüs benzerliği > 0,95 olan 8.481 ilan var; bunların %61\'i aynı host\'a ait: kopyala-yapıştır şablon açıklamalar. Birebir tekrar değil, ayrı daireler oldukları için silinmedi'], { x: 7.0, y: 3.3, w: 5.7, h: 3.6, fontSize: 13 });

s = content('Ölçeklemenin uzaklık ölçümüne etkisi');
img(s, '35_olcekleme_uzaklik', M, 1.25, W - 2 * M, 3.8);
txt(s, ['Ölçekleme öncesi Öklid uzaklığının %77\'si availability_365\'ten (0–365), %21\'i Taksim\'e uzaklıktan geliyor: kapasite, yatak odası, puan neredeyse hiç etkilemiyor', 'Z-score sonrası her özellik eşit ağırlıkta; uzaklık sıralaması değişiyor (Spearman 0,52) ve 10 ilanın 4\'ünün en yakın komşusu değişiyor', 'Bu nedenle KNN imputation, kümeleme tabanlı aykırı tespiti ve Elastic Net öncesi ölçekleme zorunlu'], { x: M, y: 5.2, w: W - 2 * M, h: 1.7, fontSize: 14 });

// ================= 8. ALGORİTMA =================
section('Model ve Deney I', 'Elastic Net regresyon ve ön işlemesiz baseline');
s = content('Seçilen problem ve algoritma: Elastic Net');
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 1.4, w: W - 2 * M, h: 1.3, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.1, objectName: 'formul' });
s.addText('min  (1 / 2n) · ‖y − Xβ‖²  +  α · ρ · ‖β‖₁  +  (α · (1 − ρ) / 2) · ‖β‖²₂', { isTextBox: true, x: M + 0.3, y: 1.5, w: W - 2 * M - 0.6, h: 1.1, fontSize: 24, color: C.text2, fontFace: 'Cambria', align: 'center', valign: 'middle' });
txt(s, ['L1 (Lasso) cezası gereksiz özelliklerin katsayısını 0 yapar: gömülü özellik seçimi', 'L2 (Ridge) cezası birbirine bağlı özelliklerde katsayıları dengeli küçültür', 'Ölçeğe ve aykırı değerlere duyarlı: ön işlemenin etkisini görmek için uygun', 'Çözücü: koordinat inişi (coordinate descent)'], { x: M, y: 3.0, w: 7.0, h: 3.8 });
table(s, [['Parametre', 'Değer', 'Anlamı'], ['alpha (α)', '0,01', 'Toplam ceza gücü'], ['l1_ratio (ρ)', '0,5', 'L1 / L2 karışımı'], ['max_iter', '20.000', 'En fazla iterasyon'], ['random_state', '42', 'Tekrarlanabilirlik']], { x: 7.9, y: 3.0, w: 4.8, colW: [1.5, 1.0, 2.3], fontSize: 13 });
s.addText('Deney I ve Deney II\'de aynı parametreler kullanıldı (rubrik 6.3)', { isTextBox: true, x: 7.9, y: 5.4, w: 4.8, h: 0.8, fontSize: 13, italic: true, color: C.accent2 });

s = content('Deney I: ön işleme öncesinde model eğitimi');
txt(s, [{ text: 'Eğitim ve değerlendirme düzeni', b: false, o: { bold: true, color: C.accent1 } },
  'Hedefi boş 2.679 ilan çıkarıldı, 24.553 ilan 80/20 bölündü (random_state = 42)', 'Train 19.642, test 4.911 ilan. Test id\'leri kaydedildi, Deney II\'de aynısı kullanıldı',
  { text: 'Zorunlu minimum düzenlemeler (rubrik 6.1)', b: false, o: { bold: true, color: C.accent1 } },
  'price metni sayıya çevrildi ("$4,736.32" → 4736,32)', 'Model sadece sayı kabul ettiği için yalnızca hazır sayısal 58 sütun', 'Model NaN kabul etmediği için boşluklar 0 ile dolduruldu', 'Sızıntı sütunları çıkarıldı', 'Ölçekleme, encoding, aykırı işlemi, özellik üretme: yok'], { x: M, y: 1.4, w: 7.3, h: 5.5, fontSize: 14 });
card(s, 8.3, 1.4, 2.1, 1.5, '3.699', 'MAE (TL)', C.accent1); card(s, 10.6, 1.4, 2.1, 1.5, '9.372', 'RMSE (TL)', C.accent1);
card(s, 8.3, 3.1, 2.1, 1.5, '0,046', 'R²', C.accent1); card(s, 10.6, 3.1, 2.1, 1.5, '60', 'Negatif fiyat tahmini', C.accent6);
txt(s, ['Model 20.000 iterasyonda yakınsamadı: host_profile_id gibi 10¹⁸ büyüklüğünde sütunlarla ölçeklenmemiş veri'], { x: 8.3, y: 4.85, w: 4.4, h: 1.9, fontSize: 13 });

s = content('Deney I: Elastic Net katsayıları');
img(s, '32a_katsayi_deney1', M, 1.2, 6.4, 5.5);
txt(s, ['Regresyonda "özellik önemi"nin karşılığı katsayılardır: özellik 1 birim artınca tahmin kaç TL değişir', 'Deney I\'de katsayılar ham ölçekte: latitude\'un katsayısı binlerce TL, çünkü 1 derece enlem 111 km', 'Ölçekler farklı olduğu için katsayılar birbiriyle karşılaştırılamaz ve yorumlanamaz', 'review_scores_communication gibi puanlar negatif çıkmış: korelasyonlu puan sütunları birbirini götürüyor (çoklu doğrusallık)', '58 katsayının 15\'i sıfır'], { x: 7.3, y: 1.4, w: 5.4, h: 5.4, fontSize: 14 });

// ================= 10. ÖN İŞLEME =================
section('Veri ön işleme', 'Bütünleştirme, temizleme, dönüştürme, ayrıklaştırma, indirgeme, özellik seçimi');
s = content('Ön işleme akışı (Deney II)');
const steps = [['1', 'Bütünleştirme', 'reviews + calendar + geojson'], ['2', 'Temizleme', 'tekrar, aykırı, hatalı giriş, gürültü'], ['3', 'Dönüştürme', 'parse, encoding, özellik üretme'], ['4', 'Ayrıklaştırma', 'binning, kavram hiyerarşisi'], ['5', 'Normalizasyon', 'z-score (train\'de fit)'], ['6', 'Özellik seçimi', 'korelasyon, varyans, L1'], ['7', 'Model', 'aynı Elastic Net, log hedef']];
const bw = 1.62, gap = 0.12;
steps.forEach((st, i) => { const x = M + i * (bw + gap);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.7, w: bw, h: 2.2, fill: { color: i === 6 ? HX.accent2 : HX.dk2 }, line: { color: i === 6 ? HX.accent2 : HX.dk2 }, rectRadius: 0.12, objectName: 'adim_' + st[0] });
  s.addText(st[0], { isTextBox: true, x, y: 1.8, w: bw, h: 0.55, fontSize: 24, bold: true, color: 'FFFFFF', align: 'center', fontFace: 'Cambria' });
  s.addText(st[1], { isTextBox: true, x: x + 0.05, y: 2.4, w: bw - 0.1, h: 0.5, fontSize: 14, bold: true, color: 'FFFFFF', align: 'center' });
  s.addText(st[2], { isTextBox: true, x: x + 0.08, y: 2.9, w: bw - 0.16, h: 0.9, fontSize: 11, color: 'E6EAF5', align: 'center', valign: 'top' }); });
txt(s, ['Satır bazlı ve veriden öğrenmeyen işlemler (parse, regex, kural tabanlı düzeltme) train ve teste aynı şekilde uygulandı', 'Veriden öğrenen işlemler (imputer, scaler, en sık amenities, nadir kategoriler, aykırı sınırları) yalnızca train\'de fit edildi: scikit-learn Pipeline + ColumnTransformer', 'Satır silme (tekrar, aykırı) yalnızca train\'e uygulandı; test satırları Deney I ile birebir aynı kaldı'], { x: M, y: 4.3, w: W - 2 * M, h: 2.5 });

s = content('Akış şeması: Deney I ve Deney II');
const flow = (y, label, items, col) => {
  s.addText(label, { isTextBox: true, x: M, y, w: 1.6, h: 1.3, fontSize: 16, bold: true, color: col, valign: 'middle', margin: 0 });
  const bw2 = 1.62, g2 = 0.28; items.forEach((t, i) => { const x = M + 1.7 + i * (bw2 + g2);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: bw2, h: 1.3, fill: { color: col }, line: { color: col }, rectRadius: 0.1, objectName: label + '_' + i });
    s.addText(t, { isTextBox: true, x: x + 0.06, y, w: bw2 - 0.12, h: 1.3, fontSize: 12, color: 'FFFFFF', align: 'center', valign: 'middle', margin: 0 });
    if (i < items.length - 1) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + bw2 + 0.04, y: y + 0.5, w: 0.2, h: 0.3, fill: { color: 'B8BED0' }, line: { color: 'B8BED0' }, objectName: 'ok' }); }); };
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 1.7, y: 1.35, w: 1.62, h: 1.0, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.1, objectName: 'ortak' });
s.addText('Ortak: ham veri, price → sayı, hedefi boş satırları sil, 80/20 ayrım', { isTextBox: true, x: M + 3.45, y: 1.35, w: 8.5, h: 1.0, fontSize: 14, color: C.text1, valign: 'middle', margin: 0 });
s.addText('Ortak', { isTextBox: true, x: M + 1.7, y: 1.35, w: 1.62, h: 1.0, fontSize: 14, bold: true, color: C.text2, align: 'center', valign: 'middle', margin: 0 });
flow(2.7, 'Deney I', ['Hazır 58 sayısal sütun', 'Sızıntı sütunlarını çıkar', 'NaN → 0', 'Elastic Net (α=0,01, ρ=0,5)', 'Aynı 4.911 test ilanında ölç'], HX.accent1);
flow(4.4, 'Deney II', ['Bütünleştir + temizle (train\'de satır sil)', 'Özellik üret, encode', 'Train\'de fit: impute + scale', 'Aynı Elastic Net, log hedef', 'Aynı 4.911 test ilanında ölç'], HX.accent2);
s.addText('Fark yalnızca ön işlemede: model, parametreler, test satırları ve metrikler iki deneyde aynı (rubrik 6.3)', { isTextBox: true, x: M, y: 6.0, w: W - 2 * M, h: 0.6, fontSize: 14, italic: true, color: C.text2, margin: 0 });

s = content('Veri temizleme yöntemleri');
table(s, [['Problem', 'Uygulanan yöntem', 'Sonuç'],
  ['Tamamen boş / sabit / URL sütunları', 'Sütun eleme', '14 boş + 3 sabit + 10 URL/ID sütun'],
  ['Eksik sayısal değer', 'Medyan doldurma + eksiklik göstergesi (train\'de fit)', '0 eksik değer modele girdi'],
  ['Eksik kategorik değer', 'Mod ile doldurma', ''],
  ['Birebir tekrar', 'drop_duplicates (id hariç tüm sütunlar)', '4 kayıt silindi (train)'],
  ['Yakın tekrar', 'Aynı host + ad + koordinat + fiyat', '92 kayıt silindi (train)'],
  ['Fiyat aykırıları', 'log fiyat üzerinde IQR (Q1 − 1,5·IQR, Q3 + 1,5·IQR)', '719 kayıt silindi (train)'],
  ['Hatalı giriş', 'bedrooms > accommodates → NaN; beds > 3 × accommodates → NaN', '241 + 101 değer düzeltildi'],
  ['Gece sınırı aşımı', 'minimum_nights 365\'e, maximum_nights 1.125\'e kırpıldı', '14 + 5 değer'],
  ['Takvim tutarsızlığı', 'min > max olan günlerde iki değer yer değiştirdi', '3.634 gün'],
  ['Gürültülü metin', 'HTML etiketi, emoji ve fazla boşluk silme (regex)', '%38,6 açıklama temizlendi'],
  ['Tutarsız yazım', 'host_location küçük harf + Türkçe karakter standardizasyonu', '4 yazım → 1 kategori']], { colW: [3.2, 5.6, 3.3], fontSize: 13 });

s = content('Bütünleştirme, dönüştürme ve özellik üretme');
table(s, [['Kaynak / işlem', 'Üretilen özellikler'],
  ['reviews.csv.gz (aggregation, snapshot öncesi)', 'ortalama yorum uzunluğu, Türkçe yorum oranı, tekil yorumcu, son 1 yıl payı'],
  ['calendar.csv.gz (aggregation)', 'müsaitlik oranı, yaz müsaitliği, medyan min. gece, tutarsız gün sayısı'],
  ['neighbourhoods.geojson + koordinat', 'Taksim ve Sultanahmet\'e uzaklık (haversine), yaka (Avrupa/Anadolu)'],
  ['bathrooms_text (regex)', 'banyo sayısı ("Half-bath" → 0,5), paylaşımlı banyo bayrağı'],
  ['amenities (JSON + normalizasyon)', '4.403 değer → 60 multi-hot özellik + olanak sayısı ("Fast wifi – 56 Mbps" → wifi)'],
  ['Tarihler', 'host deneyimi (ay), ilk / son yorumdan beri geçen gün'],
  ['license', 'missing / exempt / non-real-estate / sahte örnek "12-3456" / numaralı'],
  ['Kategorikler', 'One-hot; 30\'dan az ilanlı kategoriler "infrequent" olarak birleşti (property_type: 77 → 18 + infrequent)'],
  ['Hedef', 'log(1 + fiyat); tahminler TL\'ye geri çevrildi, metrikler TL']], { colW: [4.2, 7.9], fontSize: 13 });
s.addText('Şema bütünleştirme: listings.id ↔ reviews.listing_id ↔ calendar.listing_id; neighbourhood_cleansed ↔ geojson.neighbourhood. Çelişki kontrolü: listings.number_of_reviews ile reviews\'dan sayılan yorum birebir aynı çıktı.', { isTextBox: true, x: M, y: 6.1, w: W - 2 * M, h: 0.8, fontSize: 13, italic: true, color: C.text2 });

s = content('Ayrıklaştırma ve düzleştirme');
img(s, '27_binning', M, 1.3, 7.0, 2.3);
table(s, [['Orijinal puan', '2,88', '4,00', '4,23', '4,32', '4,38', '4,56'], ['Bin means', '3,70', '3,70', '3,70', '4,42', '4,42', '4,42'], ['Bin median', '4,00', '4,00', '4,00', '4,38', '4,38', '4,38'], ['Bin boundaries', '2,88', '4,23', '4,23', '4,32', '4,32', '4,56']], { x: M, y: 3.8, w: 7.0, fontSize: 12, colW: [1.9, 0.85, 0.85, 0.85, 0.85, 0.85, 0.85] });
txt(s, ['Equal-width kutular çok dengesiz (çoğu ilan ilk kutuda), equal-frequency daha dengeli', 'Karar ağacı tabanlı: Taksim\'e uzaklık için fiyatı en iyi ayıran kesimler 1,3 / 2,9 / 4,1 / 7,1 km', 'K-means tabanlı: merkezler 2,6 / 12,6 / 26,4 / 48,1 / 71,7 km', 'ChiMerge (oda tipine göre): accommodates → {1}, {2}, {3}, {4–16}', 'Kavram hiyerarşisi: İlçe → Yaka → İstanbul (15.500 Avrupa, 3.327 Anadolu)'], { x: 7.9, y: 1.4, w: 4.8, h: 5.4, fontSize: 13 });

s = content('Veri indirgeme: örnekleme ve sıkıştırma');
img(s, '28_ornekleme', M, 1.3, 7.4, 2.4);
table(s, [['Yöntem', 'Satır', 'İndirgeme', 'KS', 'İlçe TVD'], ['SRSWOR', '20.000', '%96,8', '0,0105', '0,0077'], ['SRSWR', '20.000 (269 tekrar)', '%96,8', '0,0043', '0,0080'], ['Stratified (ilçe)', '20.002', '%96,8', '0,0040', '0,0002'], ['Cluster (ilan)', '19.376', '%96,9', '0,0198', '0,0757']], { x: M, y: 3.9, w: 7.4, fontSize: 12, colW: [2.0, 1.9, 1.2, 1.1, 1.2] });
txt(s, ['reviews (624.804 satır) üzerinde dört örnekleme: en temsilî olan stratified (ilçe dağılımı neredeyse birebir)', 'Cluster sampling en çok sapıyor: aynı ilanın yorumları birbirine benziyor', 'Aggregation: calendar 9,94 M → 27.232 satır (%99,7), reviews 624.804 → 17.571 satır (%97,2)', 'Lossless gzip: 3,82 → 1,16 MB (%70); lossy float32: 7,31 → 3,99 MB, en büyük hata 4·10⁻⁶', 'Data cube: yaka × ilçe × oda tipi (114 hücre) → roll-up yaka × oda tipi (8 hücre)'], { x: 8.2, y: 1.4, w: 4.5, h: 5.5, fontSize: 13 });

s = content('Her yöntemin veri seti üzerindeki etkisi (veri kalitesi)');
table(s, [['Veri seti özelliği', 'Ön işleme öncesi', 'Ön işleme sonrası', 'Hangi yöntemle'],
  ['Eğitim kaydı sayısı', '19.642', '18.827', 'Tekrar silme (96) + IQR aykırı silme (719)'],
  ['Ham sütun / model özelliği', '90 sütun, 58 sayısal kullanıldı', '117 özellik → 187 model girdisi', 'Eleme, özellik üretme, one-hot, multi-hot'],
  ['Eksik değer (train hücre)', '380.186', '0 (modele giren)', 'Sütun eleme + medyan/mod doldurma'],
  ['Tekrarlanan kayıt', '4 birebir + 96 yakın', '0', 'drop_duplicates'],
  ['IQR\'a göre aykırı (fiyat)', '1.345', '111 (log ölçekte)', 'log dönüşümü + IQR'],
  ['Bellekte veri boyutu', '122,1 MB', '23,2 MB', 'Metin/URL sütunlarını çıkarma, sayısallaştırma'],
  ['Sıfırlanan katsayı (L1)', '-', '91 / 187', 'Elastic Net gömülü özellik seçimi']], { colW: [2.8, 2.7, 2.9, 3.7], fontSize: 13 });
s.addText('Satır ve özellik sayısındaki azalma tek başına başarı sayılmadı: her değişikliğin model performansına etkisi ek deneylerde ayrı ayrı ölçüldü.', { isTextBox: true, x: M, y: 5.6, w: W - 2 * M, h: 0.9, fontSize: 14, italic: true, color: C.text2 });

s = content('Özellik sayısının değişimi');
img(s, '36_ozellik_sayisi', M, 1.25, W - 2 * M, 3.9);
txt(s, ['Deney I: 90 ham sütunun yalnızca hazır sayısal 58\'i kullanıldı', 'Deney II: boş, gereksiz ve sızıntı sütunları atılınca 55 kaldı; bütünleştirme ve özellik üretimiyle 117\'ye çıktı; fazlalık analizi 4\'ünü attı', 'One-hot ve eksiklik göstergeleriyle model girdisi 187; Elastic Net\'in L1 cezası 91\'ini sıfırladı, 96 özellik kaldı'], { x: M, y: 5.3, w: W - 2 * M, h: 1.6, fontSize: 14 });

s = content('Histogram ve normalizasyon: ön işleme öncesi ve sonrası');
img(s, '01_histogram_fiyat_once_sonra', M, 1.25, 7.4, 2.6);
img(s, '23_normalizasyon_once_sonra', M, 4.0, 7.4, 2.4);
txt(s, ['Üstte hedef: ham fiyat (log y ekseni, aşırı sağa çarpık) → log fiyat (çan eğrisine yakın)', 'Altta özellikler: ham ölçekte number_of_reviews ve availability_365 diğerlerini eziyor; Min-Max hepsini 0–1\'e, Z-score ortalama 0, std 1\'e getiriyor', 'Z-score aykırılara Min-Max\'tan daha dayanıklı: Min-Max\'ta tek bir uç değer diğerlerini 0\'a sıkıştırıyor'], { x: 8.3, y: 1.4, w: 4.4, h: 5.4, fontSize: 14 });

s = content('Boxplot: ön işleme öncesi ve sonrası');
img(s, '02_boxplot_fiyat_once_sonra', M, 1.3, 7.6, 2.6);
img(s, '06_scatter_once_sonra', M, 4.0, 7.6, 2.8);
txt(s, ['Boxplot (log eksen): ham veride 4,9 milyon TL\'ye uzanan uzun bir kuyruk var', 'Train\'de log fiyat üzerinde IQR ile 719 ilan aykırı sayıldı (sınırlar 532–26.154 TL)', 'Scatter: kapasite ile fiyat arasındaki ilişki ham ölçekte görünmüyor, log ölçekte belirgin artış eğilimi var', 'Test setindeki aykırılara dokunulmadı'], { x: 8.5, y: 1.4, w: 4.2, h: 5.4, fontSize: 14 });

s = content('Korelasyon matrisi: ön işleme öncesi ve sonrası');
img(s, '09_korelasyon_once', M, 1.25, 5.9, 4.9); img(s, '10_korelasyon_sonra', 6.8, 1.25, 5.9, 4.9);
txt(s, ['Solda ham 50 sayısal sütun: birbirinin türevi olan bloklar (minimum_nights ailesi, availability ailesi, host listing sayıları) koyu kareler halinde', 'Sağda işlenmiş özellikler: |r| > 0,95 olan 4 özellik çıkarıldı, kalan bloklar Elastic Net\'in L2 cezasıyla dengelendi'], { x: M, y: 6.2, w: W - 2 * M, h: 0.8, fontSize: 13 });

s = content('PCA: ön işleme öncesi ve sonrası');
img(s, '31_pca_once_sonra', M, 1.25, W - 2 * M, 3.9);
txt(s, ['Önce: ham veride PC1 varyansın %79\'unu açıklıyor ama bu yalnızca id sütunu (10¹⁸ büyüklüğünde). PCA ölçeğe duyarlı olduğu için anlamsız bir sonuç', 'Sonra: ölçeklenmiş 187 özellikte PC1 %20, PC2 %8 açıklıyor; iki küme görünüyor (bütün ev ve özel oda) ve fiyat rengi bir yönde artıyor', '%95 varyans için 83 bileşen gerekiyor; PCA ile model (ek deney A, adım 7) hatayı biraz artırdı'], { x: M, y: 5.3, w: W - 2 * M, h: 1.6, fontSize: 14 });

s = content('Veri sızıntısının önlenmesi');
txt(s, ['Train-test ayrımı her şeyden önce, ham veride tek bir kez yapıldı', 'Hedefin kopyası veya türevi olan sütunlar (price_quote_*, estimated_revenue_l365d) iki deneyde de çıkarıldı', 'Imputer, scaler, one-hot sözlüğü, en sık 60 amenity, fazlalık analizi ve IQR sınırları yalnızca train\'den öğrenildi', 'Pipeline sayesinde test verisine yalnızca transform uygulandı (fit edilmedi)', 'reviews\'tan yalnızca snapshot tarihine kadar olan yorumlar kullanıldı', 'Test satırları silinmedi: aykırı ve tekrar silme yalnızca train\'de yapıldı'], { x: M, y: 1.4, w: 7.4, h: 5.5 });
card(s, 8.6, 1.5, 4.1, 1.7, '4.911', 'Deney I ve II\'de birebir aynı test ilanı', C.accent1);
card(s, 8.6, 3.4, 4.1, 1.7, '≈ 1,0', 'Sızıntı sütunlarıyla elde edilecek sahte R²', C.accent6);

// ================= 12-13. SONUÇLAR =================
section('Deney II ve karşılaştırma', 'Aynı model, aynı parametreler, aynı test seti');
s = content('Deney II: ön işleme sonrasında model eğitimi');
img(s, '18_gercek_vs_tahmin', M, 1.3, 7.6, 3.4);
card(s, 8.5, 1.4, 2.0, 1.5, '2.430', 'MAE (TL)', C.accent2); card(s, 10.7, 1.4, 2.0, 1.5, '971', 'Medyan hata (TL)', C.accent2);
card(s, 8.5, 3.1, 2.0, 1.5, '0,50', 'R² (log fiyat)', C.accent2); card(s, 10.7, 3.1, 2.0, 1.5, '0', 'Negatif tahmin', C.accent2);
txt(s, ['Gerçek ve tahmin grafiği (log eksen): Deney I\'de tahminler dağınık bir bulut, bir kısmı negatif (alt sınırda yığılma). Deney II\'de noktalar köşegen çevresinde toplanıyor.', 'Eğitim süresi 7,4 sn\'den 0,9 sn\'ye düştü; model yakınsadı'], { x: M, y: 4.9, w: W - 2 * M, h: 1.9, fontSize: 14 });

s = content('Deney II: Elastic Net katsayıları');
img(s, '32b_katsayi_deney2', M, 1.2, 7.4, 5.0);
txt(s, ['Tüm özellikler aynı ölçekte (z-score) ve hedef log fiyat: katsayılar artık karşılaştırılabilir', 'Katsayı ≈ özellik 1 std artınca fiyatın yaklaşık yüzde kaç değiştiği (0,15 ≈ %16)', 'En güçlü: lisansı olmayan ilanlar ve özel odalar daha ucuz; kapasite, yatak odası ve klima fiyatı artırıyor', 'minimum_nights negatif: uzun dönem ilanların gecelik fiyatı düşük', '187 katsayının 91\'i L1 ile sıfırlandı'], { x: 8.3, y: 1.4, w: 4.4, h: 5.4, fontSize: 14 });

s = content('Deney I ve Deney II karşılaştırması');
const lab = ['Deney I', 'Deney II'];
[['MAE (TL)', [3699, 2430]], ['Medyan hata (TL)', [2382, 971]], ['RMSE (TL)', [9372, 9190]]].forEach((m, i) => {
  s.addChart(pres.charts.BAR, [{ name: m[0], labels: lab, values: m[1] }], Object.assign({}, chartBase, { x: M + i * 3.0, y: 1.3, w: 2.9, h: 3.2, chartColors: [HX.accent1, HX.accent2], showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '#,##0', showLegend: false, showTitle: true, title: m[0], barGapWidthPct: 50, valAxisHidden: true, valGridLine: { style: 'none' } })); });
table(s, [['Ölçüt', 'Deney I', 'Deney II', 'Değişim'], ['MAE', '3.699', '2.430', '%34 iyi'], ['Medyan AE', '2.382', '971', '%59 iyi'], ['MSE', '87,8 M', '84,5 M', '%4 iyi'], ['RMSE', '9.372', '9.190', '%2 iyi'], ['R²', '0,046', '0,082', '+0,036'], ['R² (log)', '−1,29', '0,50', '+1,79'], ['Süre', '7,4 sn', '0,9 sn', '8 kat hızlı']], { x: 9.7, y: 1.3, w: 3.0, colW: [0.9, 0.7, 0.7, 0.7], fontSize: 11 });
txt(s, ['Tipik ilanı ölçen MAE ve medyan hata belirgin düştü', 'R² ve RMSE, karesi alınan hatayı ölçtüğü için birkaç uç ilana çok duyarlı ve az değişti (sonraki slayt)'], { x: M, y: 4.8, w: 8.9, h: 2.0, fontSize: 15 });

s = content('Neden R² az arttı? Hata analizi');
img(s, '19_hata_grafikleri', M, 1.3, 7.8, 2.8);
card(s, 8.7, 1.3, 4.0, 1.35, '%77–87', 'Hata karelerinin en pahalı %1\'lik test ilanlarından gelen payı', C.accent6);
card(s, 8.7, 2.8, 4.0, 1.35, '417.277 TL', 'Testteki en pahalı ilan (medyan 3.710)', C.accent6);
txt(s, ['Rubrik gereği test satırları silinmedi, bu yüzden uç fiyatlar test setinde kaldı', 'Doğrusal model log ölçekte öğrendiği için uç ilanları olduğundan düşük tahmin ediyor; tek bir 417.000 TL\'lik ilan bile MSE\'ye milyarlarca TL² ekliyor', 'Aynı modelle en pahalı %1 hariç tutulduğunda R² −0,17\'den 0,34\'e çıkıyor (yalnızca analiz amaçlı, ana metrik değil)', 'Sonuç: ön işleme tipik ilanlarda hatayı büyük ölçüde düşürdü; uç fiyatları açıklamak için doğrusal modelin kapasitesi sınırlı'], { x: M, y: 4.4, w: W - 2 * M, h: 2.5, fontSize: 15 });

s = content('Eğitim süresi ve yakınsama karşılaştırması');
img(s, '24_egitim_suresi', M, 1.3, 5.0, 3.5);
card(s, 6.0, 1.4, 3.2, 1.6, '7,4 sn', 'Deney I eğitim süresi, 20.000 iterasyonda yakınsamadı', C.accent1);
card(s, 9.5, 1.4, 3.2, 1.6, '0,9 sn', 'Deney II eğitim süresi, yakınsadı', C.accent2);
txt(s, ['Deney II\'de özellik sayısı 58\'den 187\'ye çıkmasına rağmen eğitim 8 kat hızlandı', 'Neden: koordinat inişi (coordinate descent) ölçeklenmemiş veride çok yavaş ilerler; id gibi 10¹⁸ büyüklüğündeki sütunlar adımları dengesizleştirir', 'Ölçekleme sonrası tüm sütunlar benzer büyüklükte, algoritma birkaç yüz iterasyonda yakınsıyor', 'Sınıflandırmadaki ROC ve confusion matrix regresyonda yoktur; karşılıkları gerçek–tahmin ve hata grafikleri (önceki slaytlar)'], { x: 6.0, y: 3.2, w: 6.7, h: 3.7, fontSize: 14 });

// ================= 14. EK DENEYLER =================
section('Ek deneyler', 'Her ön işleme adımının katkısı ve alternatif yöntemlerin karşılaştırılması');
s = content('Ek deney A: ön işleme adımlarının kümülatif etkisi');
const ab = { labels: ['1 Orijinal', '2 Temizleme', '3 Z-score', '4 Log hedef', '5 Bütünleştirme', '6 Özellik seçimi', '7 PCA'] };
s.addChart(pres.charts.LINE, [{ name: 'MAE (TL)', labels: ab.labels, values: [3699, 2476, 2486, 2435, 2430, 2430, 2476] }, { name: 'Medyan hata (TL)', labels: ab.labels, values: [2382, 1249, 1248, 972, 971, 971, 1012] }],
  Object.assign({}, chartBase, { x: M, y: 1.3, w: 7.2, h: 3.4, chartColors: [HX.accent1, HX.accent2], lineSize: 2, lineDataSymbol: 'circle', lineDataSymbolSize: 8, showLegend: true, legendPos: 'b', showTitle: true, title: 'Hata (TL), düşük daha iyi', catAxisLabelFontSize: 10 }));
table(s, [['#', 'Adım', 'MAE', 'R²', 'R² log'], ['1', 'Orijinal (Deney I)', '3.699', '0,046', '−1,29'], ['2', '+ Temizleme, özellik çıkarımı', '2.476', '0,112', '−0,55'], ['3', '+ Z-score', '2.486', '0,109', '−0,57'], ['4', '+ Log hedef', '2.435', '0,082', '0,50'], ['5', '+ Bütünleştirme', '2.430', '0,082', '0,50'], ['6', '+ Özellik seçimi (Deney II)', '2.430', '0,082', '0,50'], ['7', '+ PCA (82 bileşen)', '2.476', '0,073', '0,47']], { x: 8.0, y: 1.3, w: 4.7, colW: [0.3, 2.2, 0.75, 0.7, 0.75], fontSize: 11 });
txt(s, ['En büyük katkı temizleme ve özellik çıkarımından (MAE −%33)', 'Log dönüşümü tipik ilanı iyileştirirken TL cinsinden R²\'yi düşürüyor: uç ilanları küçük tahmin ediyor', 'Bütünleştirme ve özellik seçimi performansı korurken modeli sadeleştirdi; PCA yorumlanabilirliği kaybettirdi ve hatayı biraz artırdı'], { x: M, y: 4.9, w: W - 2 * M, h: 2.0, fontSize: 14 });

s = content('Ek deney B, C, D: normalizasyon, eksik değer ve aykırı değer yöntemleri');
img(s, '22_yontem_karsilastirma', M, 1.3, W - 2 * M, 2.7);
txt(s, ['Normalizasyon: MAD (2.423) ve z-score (2.430) en iyi; decimal scaling en kötü (2.868), çünkü tüm özellikleri çok küçültüyor ve aynı alpha cezası bu küçük katsayılara görece daha güçlü etki ediyor. Min-Max aykırılara duyarlı.', 'Eksik değer: ortalama, medyan ve KNN neredeyse aynı (≈ 2.430). KNN 34 sn, iteratif 177 sn sürdü: bu veride pahalı yöntemler fayda getirmedi.', 'Aykırı değer: hiç silmemek testte en iyi (2.419). Silme train\'i testten farklılaştırıyor; model uç fiyatları görmüyor. Z-score (173 silme) IQR\'dan (719 silme) daha az zarar verdi.'], { x: M, y: 4.2, w: W - 2 * M, h: 2.7, fontSize: 14 });

s = content('Ek deney E: hedef dengesizliği ve eğitim örneklem oranı');
img(s, '37_orneklem_orani', M, 1.3, 7.8, 3.1);
table(s, [['Train oranı', 'İlan', 'SRSWOR MAE', 'Stratified MAE'], ['%5', '941', '2.485', '2.498'], ['%10', '1.883', '2.464', '2.458'], ['%25', '4.707', '2.457', '2.436'], ['%50', '9.414', '2.438', '2.429'], ['%100', '18.827', '2.430', '2.430']], { x: 8.7, y: 1.3, w: 4.0, colW: [1.0, 0.9, 1.05, 1.05], fontSize: 12 });
txt(s, ['Regresyonda sınıf dengesizliği yok, ama hedef dengesiz: pahalı ilanlar az. Bu yüzden sınıflandırmadaki "alt örnekleme" yerine fiyat dilimine göre stratified örnekleme ile basit rastgele örnekleme (SRSWOR) karşılaştırıldı', 'Train\'in %25\'i ile bile MAE yalnızca %1 kötüleşiyor: Elastic Net az parametreli, çok veri gerektirmiyor (veri indirgeme 5.8)', '%10 ve üzerinde stratified örnekleme her seferinde SRSWOR\'dan iyi: nadir pahalı dilimi koruyor'], { x: M, y: 4.6, w: W - 2 * M, h: 2.3, fontSize: 14 });

// ================= 15. KOD =================
section('Kaynak kodları', 'Önemli bölümler');
s = content('Kod: sızıntısız Pipeline (deney2.py)');
const code1 = "num = Pipeline([('imp', SimpleImputer(strategy='median', add_indicator=True)),\n                ('scale', StandardScaler())])\ncat = Pipeline([('imp', SimpleImputer(strategy='most_frequent')),\n                ('ohe', OneHotEncoder(handle_unknown='infrequent_if_exist',\n                                      min_frequency=30))])\npre = ColumnTransformer([('num', num, num_cols), ('cat', cat, CAT)])\nreg = TransformedTargetRegressor(regressor=ElasticNet(alpha=0.01, l1_ratio=0.5),\n                                 func=np.log1p, inverse_func=np.expm1)\npipe = Pipeline([('pre', pre), ('var', VarianceThreshold(0.0)), ('model', reg)])\npipe.fit(X_train, y_train)      # tüm öğrenme yalnızca train'de\npred = pipe.predict(X_test)     # test'e yalnızca transform";
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 1.3, w: 8.4, h: 4.6, fill: { color: '1A1F36' }, line: { color: '1A1F36' }, rectRadius: 0.08, objectName: 'kod_kutusu' });
s.addText(code1, { isTextBox: true, x: M + 0.2, y: 1.45, w: 8.0, h: 4.35, fontSize: 12, fontFace: 'Courier New', color: 'E6EAF5', valign: 'top', margin: 0 });
txt(s, ['ColumnTransformer: sayısal ve kategorik sütunlara farklı işlem', 'add_indicator=True: hangi değerin eksik olduğunu ayrı bir özellik olarak ekler', 'min_frequency=30: nadir kategorileri birleştirir', 'TransformedTargetRegressor: log ölçekte eğitir, tahmini TL\'ye geri çevirir', 'VarianceThreshold: sabit sütunları atar'], { x: 9.2, y: 1.4, w: 3.5, h: 5.4, fontSize: 13 });

s = content('Kod: fiyat ayrıştırma ve özellik çıkarımı (preprocess.py)');
const code2 = "def parse_price(s):              # '$4,736.32' -> 4736.32\n    return s.str.replace(r'[$,]', '', regex=True).astype(float)\n\ndef parse_bathrooms(s):          # '1.5 shared baths' -> (1.5, 1)\n    s = s.fillna('').str.lower()\n    n = s.str.extract(r'(\\d+(?:\\.\\d+)?)')[0].astype(float)\n    n = n.where(~s.str.contains('half'), 0.5)\n    shared = s.str.contains('shared').astype(int)\n    return n, shared\n\ndef train_row_filter(tr):        # SADECE train'e uygulanır\n    tr = tr.drop_duplicates(subset=[...])\n    y = np.log1p(tr['target'])\n    q1, q3 = y.quantile([.25, .75]); iqr = q3 - q1\n    return tr[y.between(q1 - 1.5*iqr, q3 + 1.5*iqr)]";
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 1.3, w: 8.4, h: 4.6, fill: { color: '1A1F36' }, line: { color: '1A1F36' }, rectRadius: 0.08, objectName: 'kod_kutusu' });
s.addText(code2, { isTextBox: true, x: M + 0.2, y: 1.45, w: 8.0, h: 4.35, fontSize: 12, fontFace: 'Courier New', color: 'E6EAF5', valign: 'top', margin: 0 });
txt(s, ['Regex ile para birimi ve binlik ayırıcı temizliği', 'Serbest metinden sayı ve kategori çıkarımı', 'IQR sınırları train\'den hesaplanır; test satırlarına dokunulmaz', 'Dosyalar: common.py, preprocess.py, deney1.py, deney2.py, ek_deneyler.py, istatistik.py, gorsellestirme.py, benzerlik.py, ayriklastirma_indirgeme.py'], { x: 9.2, y: 1.4, w: 3.5, h: 5.4, fontSize: 13 });

s = content('Kod: veri bütünleştirme ve temizleme (preprocess.py)');
const code3 = "def reviews_features():            # reviews -> ilan başına özet\n    r = pd.read_csv(DATA + 'reviews.csv.gz')\n    r = r[pd.to_datetime(r['date']) <= SNAPSHOT]       # gelecek bilgisi yok\n    r = r.drop_duplicates(['listing_id', 'reviewer_id', 'comments'])\n    txt = clean_text(r['comments'])                    # HTML, emoji temizliği\n    g = r.assign(len=txt.str.len()).groupby('listing_id')\n    return pd.DataFrame({'rev_avg_len': g['len'].mean(), ...})\n\ndef calendar_features():           # calendar -> ilan başına özet\n    c = pd.read_csv(DATA + 'calendar.csv.gz')\n    bad = c['minimum_nights'] > c['maximum_nights']    # tutarsızlık\n    c.loc[bad, ['minimum_nights', 'maximum_nights']] = \\\n        c.loc[bad, ['maximum_nights', 'minimum_nights']].values\n    return c.groupby('listing_id')['avail'].mean()\n\n# engineer(): hatalı girişleri düzelt\nout.loc[out['bedrooms'] > out['accommodates'], 'bedrooms'] = np.nan\nout['minimum_nights'] = out['minimum_nights'].clip(upper=365)\nX = X.join(df[['id']].join(rev, on='id'))        # şema bütünleştirme (id)";
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 1.3, w: 8.4, h: 5.5, fill: { color: '1A1F36' }, line: { color: '1A1F36' }, rectRadius: 0.08, objectName: 'kod_kutusu' });
s.addText(code3, { isTextBox: true, x: M + 0.2, y: 1.4, w: 8.0, h: 5.3, fontSize: 11, fontFace: 'Courier New', color: 'E6EAF5', valign: 'top', margin: 0 });
txt(s, ['Aggregation: milyonlarca satır ilan başına birkaç özelliğe indirildi', 'Yalnızca snapshot tarihine kadar olan yorumlar: geleceği görmemek için', 'Tekrar yorumlar silindi, metin gürültüsü temizlendi', 'Takvimdeki min > max tutarsızlığı düzeltildi', 'İmkânsız değerler NaN yapılıp sonra train medyanıyla dolduruldu', 'Join: listings.id ↔ listing_id'], { x: 9.2, y: 1.4, w: 3.5, h: 5.4, fontSize: 13 });

// ================= 16. SONUÇ =================
section('Sonuçlar ve değerlendirme');
s = content('Sonuçlar ve değerlendirmeler');
card(s, M, 1.4, 3.9, 1.6, '−%34', 'MAE: 3.699 → 2.430 TL', C.accent2);
card(s, 4.7, 1.4, 3.9, 1.6, '−%59', 'Medyan hata: 2.382 → 971 TL', C.accent2);
card(s, 8.8, 1.4, 3.9, 1.6, '−1,29 → 0,50', 'R² (log fiyat)', C.accent2);
txt(s, ['Ön işleme, aynı model ve parametrelerle tipik ilanın tahmin hatasını yarıdan fazla azalttı', 'En etkili adımlar: veri temizleme ve özellik çıkarımı, ardından hedefe log dönüşümü', 'R² (TL) az arttı: test setinde bırakılan uç fiyatlar hata karesine hâkim; doğrusal model bu uçları açıklayamıyor', 'Her yöntem fayda sağlamadı: aykırı silme, PCA ve pahalı imputation yöntemleri bu veride performansı artırmadı. Bunun nedenleri ölçülerek gösterildi', 'Kısıtlar: tek snapshot, doğrusal model, fiyatı etkileyen fotoğraf ve sezon gibi bilgilerin olmaması'], { x: M, y: 3.3, w: W - 2 * M, h: 3.6, fontSize: 15 });

// ================= 17. KAYNAKÇA =================
s = content('Kaynakça');
txt(s, ['Inside Airbnb. Istanbul, Marmara, Turkey, 25 Eylül 2026. https://insideairbnb.com/get-the-data/ (CC BY 4.0)',
  'Han, J., Pei, J., Tong, H. (2022). Data Mining: Concepts and Techniques, 4. baskı. Morgan Kaufmann',
  'Zou, H., Hastie, T. (2005). Regularization and variable selection via the elastic net. Journal of the Royal Statistical Society B, 67(2), 301–320',
  'Pedregosa, F. ve diğ. (2011). Scikit-learn: Machine Learning in Python. JMLR 12, 2825–2830',
  'Gower, J. C. (1971). A general coefficient of similarity and some of its properties. Biometrics 27(4), 857–871',
  'Kerber, R. (1992). ChiMerge: Discretization of numeric attributes. AAAI-92',
  'Kütüphaneler: pandas, numpy, scikit-learn, scipy, matplotlib, wordcloud, squarify, networkx, shapely'], { x: M, y: 1.4, w: W - 2 * M, h: 5.4, fontSize: 15 });

(async () => {
  const out = '/home/user/proj/deck/airbnb_istanbul_sunum.pptx';
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log('written', out);
})();
