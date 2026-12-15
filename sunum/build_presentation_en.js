const pptxgen = require('pptxgenjs');
const path = require('path');
const { applyTheme } = require(process.env.SKILL + '/scripts/apply_theme.js');
const FIG = '/home/user/proj/deck/fig_en/';

const THEME = {
  name: 'Bogaz', headFontFace: 'Cambria', bodyFontFace: 'Calibri',
  colors: { dk1: '1A1F36', lt1: 'FFFFFF', dk2: '1E2761', lt2: 'EEF2FA', accent1: '257DE0', accent2: 'F47230',
            accent3: '00B894', accent4: 'F2A600', accent5: '6A4CE2', accent6: 'EC4647', hlink: '257DE0', folHlink: '6A4CE2' },
};
const HX = THEME.colors;
const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = 'Data Mining Project: Inside Airbnb Istanbul';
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
            { text: { text: 'Inside Airbnb Istanbul · Elastic Net Regression', options: { x: M, y: H - 0.45, w: 6, h: 0.3, fontSize: 10, color: '8A90A6' } } }],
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

// ================= 1. TITLE =================
sec = 'Introduction'; pres.addSection({ title: sec });
let s = pres.addSlide({ masterName: 'TITLE', sectionTitle: sec });
s.addText('Istanbul Airbnb Price Prediction: The Effect of Data Preprocessing on Elastic Net Performance', { placeholder: 'title' });
s.addText('Data Mining Course Project · 2026–2027 Fall\nİrem Acar · 2211504025\nInstructor: Asst. Prof. Dr. Bahar Milani · Bandırma Onyedi Eylül University', { placeholder: 'body' });

// ================= 2. PROBLEM AND AIM =================
s = content('Problem definition and project aim');
txt(s, [{ text: 'Problem', b: false, o: { bold: true, color: C.accent1, fontSize: 18 } },
  'Predict the nightly price of an Istanbul Airbnb listing from its attributes (regression)',
  'Target variable: price (TL). Inputs: location, capacity, room type, amenities, reviews, calendar',
  { text: 'Aim', b: false, o: { bold: true, color: C.accent1, fontSize: 18 } },
  'Apply preprocessing methods to a real and very dirty dataset',
  'Compare Experiment I (no preprocessing) and Experiment II (with preprocessing) using the same model and parameters',
  'Measure the contribution of each method separately with extra experiments'], { x: M, y: 1.4, w: 7.2, h: 5.4 });
card(s, 8.4, 1.5, 4.3, 1.5, 'Regression', 'Problem type', C.accent1);
card(s, 8.4, 3.2, 4.3, 1.5, 'Elastic Net', 'Algorithm (linear model with L1 + L2 penalties)', C.accent2);
card(s, 8.4, 4.9, 4.3, 1.5, 'MAE · RMSE · R²', 'Performance metrics (rubric 7.3)', C.accent3);

// ================= 3. DATA SOURCE =================
s = content('Dataset source and general characteristics');
table(s, [['File', 'Rows', 'Cols', 'Content'],
  ['listings.csv.gz', '27,232', '90', 'Main table: listing, host, location, price, ratings'],
  ['calendar.csv.gz', '9,939,684', '5', '27,232 listings × 365 days of availability and night rules'],
  ['reviews.csv.gz', '624,804', '6', 'Review texts 2011–2026 for 17,571 listings'],
  ['neighbourhoods.csv / .geojson', '39', '2', '39 district names and boundary polygons']], { w: 8.0, colW: [2.6, 1.2, 0.8, 3.4] });
txt(s, ['Source: insideairbnb.com/get-the-data', 'Istanbul, Marmara, Turkey', 'Snapshot: 25 September 2026', 'License: Creative Commons CC BY 4.0',
  'The four files were joined on id / listing_id and district name'], { x: 9.0, y: 1.4, w: 3.8, h: 3.2, fontSize: 14 });
card(s, M, 4.6, 3.8, 1.9, '~120 MB', 'Total compressed raw data', C.accent1);
card(s, 4.7, 4.6, 3.8, 1.9, '7 types', 'Numeric, categorical, binary, ordinal, date, text, list', C.accent2);
card(s, 8.8, 4.6, 3.9, 1.9, '4 sources', 'Multiple sources: data integration required', C.accent3);

// ================= 4. PROBLEMS =================
s = content('Existing problems in the dataset (1/2)');
table(s, [['Problem (rubric 3.1)', 'Finding measured in the raw data'],
  ['Missing values', 'price 9.8% empty; 14 columns 100% empty; review_scores_* 35.5% empty'],
  ['Numbers as text / units', 'price "$4,736.32": has a "$" sign but values are on the TL scale'],
  ['Outliers', 'Median price 3,710 TL, maximum 4,989,148 TL, skewness 100.3; minimum_nights 1000'],
  ['Erroneous entries', 'bedrooms > accommodates in 241 listings; values like bedrooms 50, beds 67'],
  ['Duplicate records', '5 exact duplicates, 283 with same host + name + coordinates; 8,481 near-identical descriptions'],
  ['Inconsistent data', 'host_location in 4 spellings: "İstanbul, Turkey", "Istanbul, Türkiye"...; 3,634 calendar days with min > max nights'],
  ['Noisy data', 'HTML in 38.6% of descriptions, emoji in 3%; <br/> in 21% of reviews']], { colW: [3.4, 8.7], fontSize: 15, h: 5.2 });
s = content('Existing problems in the dataset (2/2)');
table(s, [['Problem (rubric 3.1)', 'Finding measured in the raw data'],
  ['Irrelevant features', '10 URL / ID columns, 3 constant columns (scrape_id, source, has_availability)'],
  ['Redundant features', 'host_listings_count ~ calculated_host_listings_count (r = 0.94); 6 minimum_nights variants'],
  ['High dimensionality', '4,403 distinct values in amenities (variants like "Fast wifi – 56 Mbps")'],
  ['Rare categories', 'property_type has 88 categories, dozens with a single listing'],
  ['Different scales', 'Price in thousands, rating 0–5, coordinates 28–41, days 0–365'],
  ['Multiple sources', 'listings + calendar + reviews + geojson']], { colW: [3.4, 8.7], h: 3.6 });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 5.25, w: W - 2 * M, h: 1.4, fill: { color: 'FDEDE4' }, line: { color: 'FDEDE4' }, rectRadius: 0.1, objectName: 'sizinti_kutusu' });
s.addText([{ text: 'Data leakage found: ', options: { bold: true, color: C.accent2 } },
  { text: 'the price_quote_price_per_night column is 100% identical to price, and estimated_revenue_l365d is derived from price. If kept, R² would be artificially ~1. Both were removed in both experiments (rubric 6.3).' }],
  { isTextBox: true, x: M + 0.25, y: 5.35, w: W - 2 * M - 0.5, h: 1.2, fontSize: 15, color: C.text1, valign: 'middle', margin: 0 });

// ================= 5. STATISTICS =================
section('Statistical analysis', 'Data types, central tendency, dispersion, correlation, chi-square and Cramér\'s V');
s = content('Identifying data types');
s.addChart(pres.charts.BAR, [{ name: 'Column count', labels: ['Numeric (ratio)', 'Completely empty', 'Nominal (ID/URL)', 'Nominal (categorical)', 'Numeric (0-5 scale)', 'Date', 'Binary (t/f)', 'Text', 'Set (list)'], values: [36, 13, 10, 10, 7, 6, 4, 3, 1] }],
  Object.assign({}, chartBase, { x: M, y: 1.3, w: 7.4, h: 5.5, barDir: 'bar', chartColors: [HX.accent1], showValue: true, dataLabelPosition: 'outEnd', showLegend: false, showTitle: true, title: 'listings.csv.gz: types of the 90 columns', catAxisOrientation: 'maxMin', barGapWidthPct: 60 }));
txt(s, ['A single dataset contains 7 different attribute types', 'Binary columns were split into asymmetric (amenities) and symmetric (t/f)',
  'review_scores_* behave like an ordinal scale (0–5)', '13 columns are completely empty: no information, dropped directly',
  'Type information determined the choice of similarity measure (Jaccard, Gower, ordinal distance)'], { x: 8.3, y: 1.5, w: 4.4, h: 5.2 });

s = content('Measures of central tendency and dispersion');
table(s, [['Feature', 'Mean', '5% trimmed', 'Median', 'Mode', 'Std', 'MAD', 'Q1', 'Q3', 'IQR', 'Max', 'Skewness'],
  ['price (TL)', '6,022', '4,407', '3,710', '3,000', '38,240', '4,445', '2,303', '6,075', '3,772', '4,989,148', '100.3'],
  ['accommodates', '3.52', '3.30', '3', '2', '2.17', '1.57', '2', '4', '2', '16', '2.25'],
  ['bedrooms', '1.48', '1.35', '1', '1', '1.42', '0.73', '1', '2', '1', '50', '14.5'],
  ['minimum_nights', '40.8', '36.6', '2', '1', '58.3', '48.9', '1', '100', '99', '1,000', '2.83'],
  ['number_of_reviews', '22.9', '14.7', '3', '0', '50.4', '29.3', '0', '22', '22', '1,862', '5.88'],
  ['review_scores_rating', '4.58', '4.69', '4.79', '5', '0.68', '0.41', '4.50', '4.97', '0.47', '5', '−3.39']], { fontSize: 12, colW: [2.1, 0.95, 1.1, 0.85, 0.75, 0.95, 0.85, 0.75, 0.8, 0.75, 1.15, 1.05] });
txt(s, ['The mean price (6,022) is far above the median (3,710): a few extreme listings pull the mean up. The 5% trimmed mean drops to 4,407.',
  'Mean price weighted by number of reviews is 5,548 TL: listings with many reviews are slightly cheaper than average.',
  'Q3 = 100 for minimum_nights: a quarter of listings are long-term rentals, mixed in with short-stay prices.'], { x: M, y: 4.55, w: W - 2 * M, h: 2.2, fontSize: 14 });

s = content('Five-number summary, normality and outliers');
table(s, [['Feature', 'Min', 'Q1', 'Median', 'Q3', 'Max', 'IQR outliers'],
  ['price (TL)', '78.6', '2,303', '3,710', '6,075', '4,989,148', '1,656'],
  ['accommodates', '1', '2', '3', '4', '16', '1,343'],
  ['bedrooms', '0', '1', '1', '2', '50', '833'],
  ['beds', '1', '1', '2', '3', '67', '578'],
  ['minimum_nights', '1', '1', '2', '100', '1,000', '252'],
  ['number_of_reviews', '0', '0', '3', '22', '1,862', '3,470'],
  ['review_scores_rating', '0', '4.50', '4.79', '4.97', '5', '1,279']], { w: 7.6, colW: [2.2, 0.8, 0.85, 0.95, 0.85, 1.15, 0.8], fontSize: 13 });
txt(s, ['Five-number summary: Min, Q1, Median, Q3, Max. The numeric counterpart of the boxplot', 'Outlier fences: Q1 − 1.5·IQR and Q3 + 1.5·IQR', 'Max/median ratio for price is 1,345: extremely right-skewed', 'review_scores_rating is left-skewed: most ratings are 4.5–5, low ratings look like outliers but are real values (not removed)', 'D\'Agostino normality test rejects normality for all features (p < 0.001)'], { x: 8.5, y: 1.4, w: 4.2, h: 5.4, fontSize: 14 });

s = content('Skewness and normal distribution analysis');
img(s, '03_qq_quantile', M, 1.3, 8.6, 2.4);
img(s, '01_histogram_fiyat_once_sonra', M, 3.85, 8.6, 2.9);
card(s, 9.6, 1.4, 3.1, 1.6, '100.3', 'Raw price skewness', C.accent6);
card(s, 9.6, 3.2, 3.1, 1.6, '0.17', 'log(1+price) skewness', C.accent3);
txt(s, ['D\'Agostino test rejects normality in both cases (p < 0.001), but the log transform makes the distribution symmetric', 'Decision: log transform the target'], { x: 9.6, y: 5.0, w: 3.2, h: 1.9, fontSize: 13 });

s = content('Correlation, chi-square and Cramér\'s V analysis');
table(s, [['With price', 'Pearson', 'Spearman'], ['accommodates', '0.093', '0.518'], ['bedrooms', '0.066', '0.390'], ['beds', '0.061', '0.375'], ['minimum_nights', '−0.004', '−0.340'], ['calc. host listings', '0.004', '0.290'], ['review_scores_rating', '0.014', '0.174']], { w: 5.6, colW: [2.6, 1.5, 1.5], fontSize: 13 });
table(s, [['Variable pair', 'χ²', 'p', 'Cramér\'s V'], ['price band × room type', '3,081', '< 0.001', '0.205'], ['room type × superhost', '1,097', '< 0.001', '0.201'], ['room type × district', '2,674', '< 0.001', '0.181'], ['price band × district', '2,083', '< 0.001', '0.168'], ['license missing × room type', '562', '< 0.001', '0.144'], ['superhost × identity verified', '5.7', '0.017', '0.015']], { x: 6.6, w: 6.1, colW: [2.9, 0.9, 1.1, 1.2], fontSize: 13 });
txt(s, ['The large gap between Pearson and Spearman (0.09 → 0.52) shows that outlier prices hide the linear relationship. This finding supported the outlier handling and log transform decisions.',
  'Highest feature correlation is bedrooms ~ beds (0.77): a redundancy candidate. Categorical associations are significant but weak to moderate (V ≈ 0.15–0.21).'], { x: M, y: 4.95, w: W - 2 * M, h: 1.9, fontSize: 14 });

s = content('Covariance analysis');
img(s, '33_kovaryans', M, 1.25, 8.6, 3.6);
txt(s, ['Covariance shows how two variables change together, but it depends on units: price variance is 1.46·10⁹ TL² while rating variance is 0.47', 'So covariance values cannot be compared across variables; correlation is standardized covariance (r = cov / (σx·σy))', 'Covariance-based redundancy analysis needs scaling first; on scaled data the covariance matrix equals the correlation matrix'], { x: M, y: 5.0, w: W - 2 * M, h: 1.9, fontSize: 14 });
card(s, 9.5, 1.4, 3.2, 1.6, '1.46·10⁹', 'Price variance (TL²)', C.accent6);
card(s, 9.5, 3.2, 3.2, 1.6, '0.47', 'Rating variance', C.accent1);

// ================= 6. VISUALIZATION =================
section('Data visualization', '8 basic methods and 10 advanced methods');
s = content('Examining missing values');
img(s, '04_eksik_deger_bar', M, 1.25, 5.6, 5.6);
img(s, '05_eksik_deger_heatmap', 6.4, 1.3, 6.3, 3.4);
txt(s, ['Red: 14 completely empty columns (Inside Airbnb did not publish fields such as host_since and host_response_rate in this snapshot)', 'In the heatmap, review_scores_* and first/last_review are empty together: missingness is not random, it comes from listings without reviews (MNAR). So a "has reviews" indicator was added.'], { x: 6.4, y: 4.85, w: 6.3, h: 2.0, fontSize: 13 });

s = content('Data visualization: histograms');
img(s, '38_histogramlar', M, 1.25, W - 2 * M, 4.5);
txt(s, ['All eight numeric features are right-skewed (except rating): a few very large values', 'availability_365 piles up at both ends: listings that are almost always available or always booked', 'These distributions formed the basis of the log transform, scaling and outlier decisions'], { x: M, y: 5.85, w: W - 2 * M, h: 1.1, fontSize: 13 });

s = content('Data visualization: boxplot');
img(s, '34_bes_sayi_ozeti', M, 1.25, W - 2 * M, 3.9);
txt(s, ['Each box shows the Q1–Q3 range, the thick line the median, the whiskers the 1.5·IQR fence', 'Red points are outliers: erroneous or extreme entries such as bedrooms 50, beds 67, minimum_nights 1,000', 'Scales differ greatly (1–16, 0–1,862): normalization is needed'], { x: M, y: 5.3, w: W - 2 * M, h: 1.6, fontSize: 14 });

s = content('Data visualization: Q-Q plots (normality analysis)');
img(s, '03a_qq', M, 1.3, 8.0, 4.1);
txt(s, ['If the points lie on the line, the distribution is close to normal', 'Raw price: points break vertically away from the line at the right end, heavy tail (r ≈ 0.2)', 'log(1+price): points sit on the line (r = 0.99); only slight deviation at the ends', 'Result: log transform applied to the target'], { x: 8.9, y: 1.4, w: 3.8, h: 5.4 });

s = content('Data visualization: quantile plot');
img(s, '03b_quantile', M, 1.3, 5.6, 5.4);
txt(s, ['x axis is the f-value: the share of data below that value (f = (i − 0.5) / n)', 'Dashed lines are Q1, median and Q3', 'The curve steepens after 90%: the most expensive 10% is far apart from the rest', 'Even in the clean training data, price rises slowly and then explodes at the end; extreme values still matter'], { x: 6.6, y: 1.4, w: 6.1, h: 5.4 });

s = content('Data visualization: scatter plot matrix');
img(s, '07_scatter_matrix', M, 1.2, 5.7, 5.7);
txt(s, ['Diagonal: histogram of each feature', 'Off-diagonal: scatter plot of each feature pair (1,500 random listings)', 'Positive relationship between log price and accommodates, bedrooms and beds', 'bedrooms and beds are strongly related (r = 0.77): redundancy candidate', 'No clear relationship between price and review_scores_rating or availability_365'], { x: 6.7, y: 1.4, w: 6.0, h: 5.4 });

s = content('Data visualization: bar chart, price by room type and district');
img(s, '08_bar_oda_ilce', M, 1.3, W - 2 * M, 3.9);
txt(s, ['Left: 67% of listings are entire homes/apartments, 31% private rooms; very few hotel and shared rooms (category imbalance)', 'Right: the 20 districts with the highest median price. Expensive districts are not only central (Şile, Bağcılar): the location effect is not linear, so district one-hot and a distance feature were used together'], { x: M, y: 5.35, w: W - 2 * M, h: 1.5, fontSize: 14 });

s = content('Tree-Map and hierarchical visualization');
img(s, '12_treemap', M, 1.3, 7.4, 3.9); img(s, '13_hiyerarsi_sunburst', 8.2, 1.2, 4.5, 4.5);
txt(s, ['Tree-Map: area = number of listings, color = median price. Beyoğlu holds 27% of listings; Şile and Bağcılar have few listings but are expensive', 'Sunburst: concept hierarchy Istanbul → Side → District. 81% of listings are on the European side'], { x: M, y: 5.45, w: W - 2 * M, h: 1.4, fontSize: 14 });

s = content('Tag Cloud: review texts');
img(s, '11_tag_cloud', M, 1.3, W - 2 * M, 4.3);
txt(s, ['SRSWOR sample of 80,000 reviews; stop words removed after cleaning HTML and emoji', 'English reviews highlight "clean, location, host", Turkish reviews "temiz (clean), ev sahibi (host), güzel (nice)": cleanliness and location matter most to guests', 'The Turkish cloud contains German words such as "die, wohnung": language detection by Turkish characters is noisy (ü also exists in German). This was reported as a data problem'], { x: M, y: 5.6, w: W - 2 * M, h: 1.4, fontSize: 13 });

s = content('Social Network: multi-listing hosts and districts');
img(s, '14_social_network', M, 1.2, 7.4, 5.7);
txt(s, ['Bipartite graph: orange node = one of the 25 hosts with the most listings, blue node = district', 'Edge width = that host\'s number of listings in that district', 'Professional operators cluster around Beyoğlu, Şişli and Fatih', 'Shows why the calculated_host_listings_count feature matters and where template descriptions (near-duplicates) come from'], { x: 8.3, y: 1.5, w: 4.4, h: 5.3 });

s = content('Pixel-oriented visualization: calendar availability');
img(s, '15_pixel_calendar', M, 1.25, 8.4, 3.9);
txt(s, ['365 days of 300 listings from calendar.csv.gz: each pixel is one day', 'Listings at the top are booked or closed almost all year', 'Vertical breaks in June–July: hosts open their calendars differently for summer', 'This finding became the cal_summer_avail feature'], { x: 9.2, y: 1.4, w: 3.6, h: 5.4, fontSize: 14 });
img(s, '16_parallel_coordinates', M, 5.25, 4.6, 1.75);
txt(s, ['Parallel coordinates (bottom left): expensive listings (red) are high on the capacity, bedrooms and beds axes'], { x: 5.4, y: 5.4, w: 3.6, h: 1.5, fontSize: 12 });

s = content('Geographic projection');
img(s, '17_harita', M, 1.25, 8.0, 5.6);
txt(s, ['District median price (log color scale) on the neighbourhoods.geojson polygons, with the location of 4,000 listings', 'Every coordinate lies inside its own district polygon: no coordinate errors (checked, came out clean)', 'Price does not change in one direction with distance from the center; so a distance-to-Taksim feature was added'], { x: 8.9, y: 1.4, w: 3.8, h: 5.4 });

s = content('Advanced visualization: dimensional stacking');
img(s, '30_dimensional_stacking', M, 1.2, 6.9, 5.7);
txt(s, ['Four dimensions in one grid: outer axes room type × side, inner axes capacity × review rating', 'Each cell is the median price of that combination', 'Price rises with capacity in every block; the rating effect is weaker', 'Large, highly rated apartments on the Asian side are more expensive than on the European side: side and capacity interact', 'Cells with few listings (private room, 7+ guests) are noisy: small sample size'], { x: 7.8, y: 1.4, w: 4.9, h: 5.4, fontSize: 14 });

s = content('Advanced visualization: icon-based (star glyph)');
img(s, '29_star_glyph', M, 1.2, 7.4, 5.7);
txt(s, ['Each district is a star: the 7 arms are district medians of 7 features (min-max scaled)', 'Darker color means a higher district median price', 'Şile: large, well-equipped but far from the center (most expensive district, 5,000 TL)', 'Beyoğlu and Fatih: close to the center, small apartments', 'Esenyurt and Kağıthane: the cheapest of these 12 districts (≈2,600–2,700 TL)'], { x: 8.2, y: 1.4, w: 4.5, h: 5.4, fontSize: 14 });

// ================= 7. SIMILARITY =================
section('Similarity and distance measures', '12 measures compared on the same 10 listings');
s = content('Similarity and distance matrices');
img(s, '25_benzerlik_matrisleri', M, 1.2, 7.0, 5.7);
table(s, [['Data type', 'Measure'], ['Numeric (z-score)', 'Euclidean, Manhattan, Minkowski p=3, Supremum'], ['t/f columns', 'Symmetric binary, Hamming'], ['amenities (multi-hot)', 'SMC, Jaccard, asymmetric binary'], ['Rating and capacity level', 'Ordinal distance'], ['Description text', 'Cosine (TF-IDF)'], ['Mixed types', 'Gower']], { x: 7.8, y: 1.3, w: 4.9, colW: [2.0, 2.9], fontSize: 12 });
txt(s, ['Data matrix: 10 listings × 8 numeric features', 'L10 is far away in the whole Minkowski family: a large villa for 16 guests'], { x: 7.8, y: 4.95, w: 4.9, h: 1.9, fontSize: 13 });

s = content('Comparing the similarity measures');
card(s, M, 1.4, 2.9, 1.6, '0.98–1.00', 'Rank agreement of Euclidean with Manhattan, Minkowski and Supremum (Spearman)', C.accent1);
card(s, 3.7, 1.4, 2.9, 1.6, '0.52', 'Rank agreement of Euclidean before and after scaling', C.accent2);
card(s, 6.8, 1.4, 2.9, 1.6, '4 / 10', 'Listings whose nearest neighbor changes after scaling', C.accent6);
card(s, 9.9, 1.4, 2.8, 1.6, '0.55 → 0.41', 'amenities: SMC → Jaccard mean similarity', C.accent3);
img(s, '26_near_duplicate', M, 3.25, 6.2, 2.9);
txt(s, ['The Minkowski family gives almost the same ranking on this data; the real difference comes from scaling', 'SMC counts "absent in both" matches as similarity; since amenities are asymmetric, Jaccard is more appropriate', '8,481 listings have cosine similarity > 0.95; 61% of them belong to the same host: copy-paste template descriptions. They are not exact duplicates but separate apartments, so they were not removed'], { x: 7.0, y: 3.3, w: 5.7, h: 3.6, fontSize: 13 });

s = content('Effect of scaling on distance measures');
img(s, '35_olcekleme_uzaklik', M, 1.25, W - 2 * M, 3.8);
txt(s, ['Before scaling, 77% of the Euclidean distance comes from availability_365 (0–365) and 21% from distance to Taksim: capacity, bedrooms and rating barely matter', 'After z-score every feature has equal weight; the distance ranking changes (Spearman 0.52) and 4 of the 10 listings get a new nearest neighbor', 'Therefore scaling is mandatory before KNN imputation, clustering-based outlier detection and Elastic Net'], { x: M, y: 5.2, w: W - 2 * M, h: 1.7, fontSize: 14 });

// ================= 8. ALGORITHM =================
section('Model and Experiment I', 'Elastic Net regression and the no-preprocessing baseline');
s = content('Chosen problem and algorithm: Elastic Net');
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 1.4, w: W - 2 * M, h: 1.3, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.1, objectName: 'formul' });
s.addText('min  (1 / 2n) · ‖y − Xβ‖²  +  α · ρ · ‖β‖₁  +  (α · (1 − ρ) / 2) · ‖β‖²₂', { isTextBox: true, x: M + 0.3, y: 1.5, w: W - 2 * M - 0.6, h: 1.1, fontSize: 24, color: C.text2, fontFace: 'Cambria', align: 'center', valign: 'middle' });
txt(s, ['The L1 (Lasso) penalty sets coefficients of useless features to 0: embedded feature selection', 'The L2 (Ridge) penalty shrinks coefficients of correlated features in a balanced way', 'Sensitive to scale and outliers: well suited to show the effect of preprocessing', 'Solver: coordinate descent'], { x: M, y: 3.0, w: 7.0, h: 3.8 });
table(s, [['Parameter', 'Value', 'Meaning'], ['alpha (α)', '0.01', 'Overall penalty strength'], ['l1_ratio (ρ)', '0.5', 'L1 / L2 mix'], ['max_iter', '20,000', 'Maximum iterations'], ['random_state', '42', 'Reproducibility']], { x: 7.9, y: 3.0, w: 4.8, colW: [1.5, 1.0, 2.3], fontSize: 13 });
s.addText('The same parameters were used in Experiment I and Experiment II (rubric 6.3)', { isTextBox: true, x: 7.9, y: 5.4, w: 4.8, h: 0.8, fontSize: 13, italic: true, color: C.accent2 });

s = content('Experiment I: model training before preprocessing');
txt(s, [{ text: 'Training and evaluation setup', b: false, o: { bold: true, color: C.accent1 } },
  '2,679 listings with an empty target were removed; 24,553 listings split 80/20 (random_state = 42)', 'Train 19,642, test 4,911 listings. Test ids were saved and the same ones used in Experiment II',
  { text: 'Mandatory minimum adjustments (rubric 6.1)', b: false, o: { bold: true, color: C.accent1 } },
  'price text converted to a number ("$4,736.32" → 4736.32)', 'Only the 58 ready numeric columns, because the model accepts only numbers', 'Gaps filled with 0, because the model does not accept NaN', 'Leakage columns removed', 'Scaling, encoding, outlier handling, feature generation: none'], { x: M, y: 1.4, w: 7.3, h: 5.5, fontSize: 14 });
card(s, 8.3, 1.4, 2.1, 1.5, '3,699', 'MAE (TL)', C.accent1); card(s, 10.6, 1.4, 2.1, 1.5, '9,372', 'RMSE (TL)', C.accent1);
card(s, 8.3, 3.1, 2.1, 1.5, '0.046', 'R²', C.accent1); card(s, 10.6, 3.1, 2.1, 1.5, '60', 'Negative price predictions', C.accent6);
txt(s, ['The model did not converge in 20,000 iterations: unscaled data with columns of magnitude 10¹⁸ such as host_profile_id'], { x: 8.3, y: 4.85, w: 4.4, h: 1.9, fontSize: 13 });

s = content('Experiment I: Elastic Net coefficients');
img(s, '32a_katsayi_deney1', M, 1.2, 6.4, 5.5);
txt(s, ['In regression, "feature importance" corresponds to coefficients: how many TL the prediction changes when the feature increases by 1 unit', 'In Experiment I coefficients are on the raw scale: latitude\'s coefficient is thousands of TL, because 1 degree of latitude is 111 km', 'Because scales differ, coefficients cannot be compared or interpreted', 'Ratings such as review_scores_communication came out negative: correlated rating columns cancel each other (multicollinearity)', '15 of the 58 coefficients are zero'], { x: 7.3, y: 1.4, w: 5.4, h: 5.4, fontSize: 14 });

// ================= 10. PREPROCESSING =================
section('Data preprocessing', 'Integration, cleaning, transformation, discretization, reduction, feature selection');
s = content('Preprocessing workflow (Experiment II)');
const steps = [['1', 'Integration', 'reviews + calendar + geojson'], ['2', 'Cleaning', 'duplicates, outliers, erroneous entries, noise'], ['3', 'Transformation', 'parsing, encoding, feature generation'], ['4', 'Discretization', 'binning, concept hierarchy'], ['5', 'Normalization', 'z-score (fit on train)'], ['6', 'Feature selection', 'correlation, variance, L1'], ['7', 'Model', 'same Elastic Net, log target']];
const bw = 1.62, gap = 0.12;
steps.forEach((st, i) => { const x = M + i * (bw + gap);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.7, w: bw, h: 2.2, fill: { color: i === 6 ? HX.accent2 : HX.dk2 }, line: { color: i === 6 ? HX.accent2 : HX.dk2 }, rectRadius: 0.12, objectName: 'adim_' + st[0] });
  s.addText(st[0], { isTextBox: true, x, y: 1.8, w: bw, h: 0.55, fontSize: 24, bold: true, color: 'FFFFFF', align: 'center', fontFace: 'Cambria' });
  s.addText(st[1], { isTextBox: true, x: x + 0.05, y: 2.4, w: bw - 0.1, h: 0.5, fontSize: 13, bold: true, color: 'FFFFFF', align: 'center' });
  s.addText(st[2], { isTextBox: true, x: x + 0.08, y: 2.9, w: bw - 0.16, h: 0.9, fontSize: 11, color: 'E6EAF5', align: 'center', valign: 'top' }); });
txt(s, ['Row-wise operations that do not learn from data (parsing, regex, rule-based fixes) were applied identically to train and test', 'Operations that learn from data (imputer, scaler, most frequent amenities, rare categories, outlier fences) were fit on train only: scikit-learn Pipeline + ColumnTransformer', 'Row deletion (duplicates, outliers) was applied to train only; test rows stayed exactly the same as in Experiment I'], { x: M, y: 4.3, w: W - 2 * M, h: 2.5 });

s = content('Flowchart: Experiment I and Experiment II');
const flow = (y, label, items, col) => {
  s.addText(label, { isTextBox: true, x: M, y, w: 1.6, h: 1.3, fontSize: 16, bold: true, color: col, valign: 'middle', margin: 0 });
  const bw2 = 1.62, g2 = 0.28; items.forEach((t, i) => { const x = M + 1.7 + i * (bw2 + g2);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: bw2, h: 1.3, fill: { color: col }, line: { color: col }, rectRadius: 0.1, objectName: label + '_' + i });
    s.addText(t, { isTextBox: true, x: x + 0.06, y, w: bw2 - 0.12, h: 1.3, fontSize: 12, color: 'FFFFFF', align: 'center', valign: 'middle', margin: 0 });
    if (i < items.length - 1) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + bw2 + 0.04, y: y + 0.5, w: 0.2, h: 0.3, fill: { color: 'B8BED0' }, line: { color: 'B8BED0' }, objectName: 'ok' }); }); };
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 1.7, y: 1.35, w: 1.62, h: 1.0, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.1, objectName: 'ortak' });
s.addText('Shared: raw data, price → number, drop rows with empty target, 80/20 split', { isTextBox: true, x: M + 3.45, y: 1.35, w: 8.5, h: 1.0, fontSize: 14, color: C.text1, valign: 'middle', margin: 0 });
s.addText('Shared', { isTextBox: true, x: M + 1.7, y: 1.35, w: 1.62, h: 1.0, fontSize: 14, bold: true, color: C.text2, align: 'center', valign: 'middle', margin: 0 });
flow(2.7, 'Exp. I', ['58 ready numeric columns', 'Remove leakage columns', 'NaN → 0', 'Elastic Net (α=0.01, ρ=0.5)', 'Evaluate on the same 4,911 test listings'], HX.accent1);
flow(4.4, 'Exp. II', ['Integrate + clean (delete rows in train)', 'Generate features, encode', 'Fit on train: impute + scale', 'Same Elastic Net, log target', 'Evaluate on the same 4,911 test listings'], HX.accent2);
s.addText('The only difference is preprocessing: model, parameters, test rows and metrics are identical in both experiments (rubric 6.3)', { isTextBox: true, x: M, y: 6.0, w: W - 2 * M, h: 0.6, fontSize: 14, italic: true, color: C.text2, margin: 0 });

s = content('Data cleaning methods');
table(s, [['Problem', 'Method applied', 'Result'],
  ['Completely empty / constant / URL columns', 'Column removal', '14 empty + 3 constant + 10 URL/ID columns'],
  ['Missing numeric values', 'Median imputation + missing indicator (fit on train)', '0 missing values entered the model'],
  ['Missing categorical values', 'Mode imputation', ''],
  ['Exact duplicates', 'drop_duplicates (all columns except id)', '4 records removed (train)'],
  ['Near duplicates', 'Same host + name + coordinates + price', '92 records removed (train)'],
  ['Price outliers', 'IQR on log price (Q1 − 1.5·IQR, Q3 + 1.5·IQR)', '719 records removed (train)'],
  ['Erroneous entries', 'bedrooms > accommodates → NaN; beds > 3 × accommodates → NaN', '241 + 101 values fixed'],
  ['Night limits exceeded', 'minimum_nights clipped to 365, maximum_nights to 1,125', '14 + 5 values'],
  ['Calendar inconsistency', 'On days with min > max, the two values were swapped', '3,634 days'],
  ['Noisy text', 'Removing HTML tags, emoji and extra whitespace (regex)', '38.6% of descriptions cleaned'],
  ['Inconsistent spelling', 'host_location lower-casing + Turkish character standardization', '4 spellings → 1 category']], { colW: [3.2, 5.6, 3.3], fontSize: 13 });

s = content('Integration, transformation and feature generation');
table(s, [['Source / operation', 'Generated features'],
  ['reviews.csv.gz (aggregation, before snapshot)', 'mean review length, share of Turkish reviews, unique reviewers, share from the last year'],
  ['calendar.csv.gz (aggregation)', 'availability rate, summer availability, median min. nights, number of inconsistent days'],
  ['neighbourhoods.geojson + coordinates', 'distance to Taksim and Sultanahmet (haversine), side (European/Asian)'],
  ['bathrooms_text (regex)', 'number of baths ("Half-bath" → 0.5), shared bath flag'],
  ['amenities (JSON + normalization)', '4,403 values → 60 multi-hot features + amenity count ("Fast wifi – 56 Mbps" → wifi)'],
  ['Dates', 'host experience (months), days since first / last review'],
  ['license', 'missing / exempt / non-real-estate / fake sample "12-3456" / numbered'],
  ['Categoricals', 'One-hot; categories with fewer than 30 listings merged as "infrequent" (property_type: 77 → 18 + infrequent)'],
  ['Target', 'log(1 + price); predictions converted back to TL, metrics in TL']], { colW: [4.2, 7.9], fontSize: 13 });
s.addText('Schema integration: listings.id ↔ reviews.listing_id ↔ calendar.listing_id; neighbourhood_cleansed ↔ geojson.neighbourhood. Conflict check: listings.number_of_reviews exactly matched the review count from reviews.', { isTextBox: true, x: M, y: 6.1, w: W - 2 * M, h: 0.8, fontSize: 13, italic: true, color: C.text2 });

s = content('Discretization and smoothing');
img(s, '27_binning', M, 1.3, 7.0, 2.3);
table(s, [['Original rating', '2.88', '4.00', '4.23', '4.32', '4.38', '4.56'], ['Bin means', '3.70', '3.70', '3.70', '4.42', '4.42', '4.42'], ['Bin median', '4.00', '4.00', '4.00', '4.38', '4.38', '4.38'], ['Bin boundaries', '2.88', '4.23', '4.23', '4.32', '4.32', '4.56']], { x: M, y: 3.8, w: 7.0, fontSize: 12, colW: [1.9, 0.85, 0.85, 0.85, 0.85, 0.85, 0.85] });
txt(s, ['Equal-width bins are very unbalanced (most listings in the first bin), equal-frequency is more balanced', 'Decision tree based: the cuts that best separate price for distance to Taksim are 1.3 / 2.9 / 4.1 / 7.1 km', 'K-means based: centers at 2.6 / 12.6 / 26.4 / 48.1 / 71.7 km', 'ChiMerge (by room type): accommodates → {1}, {2}, {3}, {4–16}', 'Concept hierarchy: District → Side → Istanbul (15,500 European, 3,327 Asian)'], { x: 7.9, y: 1.4, w: 4.8, h: 5.4, fontSize: 13 });

s = content('Data reduction: sampling and compression');
img(s, '28_ornekleme', M, 1.3, 7.4, 2.4);
table(s, [['Method', 'Rows', 'Reduction', 'KS', 'District TVD'], ['SRSWOR', '20,000', '96.8%', '0.0105', '0.0077'], ['SRSWR', '20,000 (269 repeats)', '96.8%', '0.0043', '0.0080'], ['Stratified (district)', '20,002', '96.8%', '0.0040', '0.0002'], ['Cluster (listing)', '19,376', '96.9%', '0.0198', '0.0757']], { x: M, y: 3.9, w: 7.4, fontSize: 12, colW: [2.0, 1.9, 1.2, 1.1, 1.2] });
txt(s, ['Four sampling methods on reviews (624,804 rows): stratified is the most representative (district distribution almost identical)', 'Cluster sampling deviates the most: reviews of the same listing resemble each other', 'Aggregation: calendar 9.94 M → 27,232 rows (99.7%), reviews 624,804 → 17,571 rows (97.2%)', 'Lossless gzip: 3.82 → 1.16 MB (70%); lossy float32: 7.31 → 3.99 MB, max error 4·10⁻⁶', 'Data cube: side × district × room type (114 cells) → roll-up side × room type (8 cells)'], { x: 8.2, y: 1.4, w: 4.5, h: 5.5, fontSize: 13 });

s = content('Effect of each method on the dataset (data quality)');
table(s, [['Dataset property', 'Before preprocessing', 'After preprocessing', 'By which method'],
  ['Number of training records', '19,642', '18,827', 'Duplicate removal (96) + IQR outlier removal (719)'],
  ['Raw columns / model features', '90 columns, 58 numeric used', '117 features → 187 model inputs', 'Removal, feature generation, one-hot, multi-hot'],
  ['Missing values (train cells)', '380,186', '0 (entering the model)', 'Column removal + median/mode imputation'],
  ['Duplicate records', '4 exact + 96 near', '0', 'drop_duplicates'],
  ['IQR outliers (price)', '1,345', '111 (on log scale)', 'log transform + IQR'],
  ['In-memory data size', '122.1 MB', '23.2 MB', 'Dropping text/URL columns, numeric encoding'],
  ['Coefficients zeroed (L1)', '-', '91 / 187', 'Elastic Net embedded feature selection']], { colW: [2.8, 2.7, 2.9, 3.7], fontSize: 13 });
s.addText('A drop in row and feature counts was not treated as success on its own: the effect of each change on model performance was measured separately in the extra experiments.', { isTextBox: true, x: M, y: 5.6, w: W - 2 * M, h: 0.9, fontSize: 14, italic: true, color: C.text2 });

s = content('Change in the number of features');
img(s, '36_ozellik_sayisi', M, 1.25, W - 2 * M, 3.9);
txt(s, ['Experiment I: only the 58 ready numeric columns of the 90 raw columns were used', 'Experiment II: 55 remained after dropping empty, irrelevant and leakage columns; integration and feature generation raised this to 117; redundancy analysis removed 4', 'With one-hot and missing indicators the model input is 187; Elastic Net\'s L1 penalty zeroed 91, leaving 96 features'], { x: M, y: 5.3, w: W - 2 * M, h: 1.6, fontSize: 14 });

s = content('Histogram and normalization: before and after preprocessing');
img(s, '01_histogram_fiyat_once_sonra', M, 1.25, 7.4, 2.6);
img(s, '23_normalizasyon_once_sonra', M, 4.0, 7.4, 2.4);
txt(s, ['Top, the target: raw price (log y axis, extremely right-skewed) → log price (close to a bell curve)', 'Bottom, the features: on the raw scale number_of_reviews and availability_365 dominate the others; Min-Max brings all to 0–1, Z-score to mean 0, std 1', 'Z-score is more robust to outliers than Min-Max: in Min-Max a single extreme value squeezes the others toward 0'], { x: 8.3, y: 1.4, w: 4.4, h: 5.4, fontSize: 14 });

s = content('Boxplot: before and after preprocessing');
img(s, '02_boxplot_fiyat_once_sonra', M, 1.3, 7.6, 2.6);
img(s, '06_scatter_once_sonra', M, 4.0, 7.6, 2.8);
txt(s, ['Boxplot (log axis): the raw data has a long tail reaching 4.9 million TL', 'In train, 719 listings were flagged as outliers with IQR on log price (fences 532–26,154 TL)', 'Scatter: the capacity–price relationship is invisible on the raw scale, while the log scale shows a clear upward trend', 'Outliers in the test set were not touched'], { x: 8.5, y: 1.4, w: 4.2, h: 5.4, fontSize: 14 });

s = content('Correlation matrix: before and after preprocessing');
img(s, '09_korelasyon_once', M, 1.25, 5.9, 4.9); img(s, '10_korelasyon_sonra', 6.8, 1.25, 5.9, 4.9);
txt(s, ['Left, the raw numeric columns: blocks of derived columns (minimum_nights family, availability family, host listing counts) appear as dark squares', 'Right, processed features: 4 features with |r| > 0.95 were removed, the remaining blocks are balanced by Elastic Net\'s L2 penalty'], { x: M, y: 6.2, w: W - 2 * M, h: 0.8, fontSize: 13 });

s = content('PCA: before and after preprocessing');
img(s, '31_pca_once_sonra', M, 1.25, W - 2 * M, 3.9);
txt(s, ['Before: on raw data PC1 explains 79% of the variance, but it is just the id column (magnitude 10¹⁸). PCA is scale-sensitive, so the result is meaningless', 'After: on the 187 scaled features PC1 explains 20%, PC2 8%; two clusters appear (entire home and private room) and the price color increases in one direction', '83 components are needed for 95% variance; the model with PCA (extra experiment A, step 7) slightly increased the error'], { x: M, y: 5.3, w: W - 2 * M, h: 1.6, fontSize: 14 });

s = content('Preventing data leakage');
txt(s, ['The train-test split was done once, on the raw data, before anything else', 'Columns that copy or derive from the target (price_quote_*, estimated_revenue_l365d) were removed in both experiments', 'Imputer, scaler, one-hot vocabulary, top 60 amenities, redundancy analysis and IQR fences were learned from train only', 'Thanks to the Pipeline, only transform was applied to the test data (never fit)', 'Only reviews up to the snapshot date were used from reviews', 'No test rows were deleted: outlier and duplicate removal was done in train only'], { x: M, y: 1.4, w: 7.4, h: 5.5 });
card(s, 8.6, 1.5, 4.1, 1.7, '4,911', 'Identical test listings in Experiments I and II', C.accent1);
card(s, 8.6, 3.4, 4.1, 1.7, '≈ 1.0', 'Fake R² that the leakage columns would produce', C.accent6);

// ================= 12-13. RESULTS =================
section('Experiment II and comparison', 'Same model, same parameters, same test set');
s = content('Experiment II: model training after preprocessing');
img(s, '18_gercek_vs_tahmin', M, 1.3, 7.6, 3.4);
card(s, 8.5, 1.4, 2.0, 1.5, '2,430', 'MAE (TL)', C.accent2); card(s, 10.7, 1.4, 2.0, 1.5, '971', 'Median error (TL)', C.accent2);
card(s, 8.5, 3.1, 2.0, 1.5, '0.50', 'R² (log price)', C.accent2); card(s, 10.7, 3.1, 2.0, 1.5, '0', 'Negative predictions', C.accent2);
txt(s, ['Actual vs predicted plot (log axes): in Experiment I predictions form a scattered cloud, some negative (piled at the lower bound). In Experiment II points gather around the diagonal.', 'Training time dropped from 8.1 s to 0.9 s; the model converged'], { x: M, y: 4.9, w: W - 2 * M, h: 1.9, fontSize: 14 });

s = content('Experiment II: Elastic Net coefficients');
img(s, '32b_katsayi_deney2', M, 1.2, 7.4, 5.0);
txt(s, ['All features are on the same scale (z-score) and the target is log price: coefficients are now comparable', 'Coefficient ≈ approximate percentage change in price when the feature increases by 1 std (0.15 ≈ 16%)', 'Strongest: unlicensed listings and private rooms are cheaper; capacity, bedrooms and air conditioning raise the price', 'minimum_nights is negative: long-term listings have lower nightly prices', '91 of the 187 coefficients were set to zero by L1'], { x: 8.3, y: 1.4, w: 4.4, h: 5.4, fontSize: 14 });

s = content('Comparison of Experiment I and Experiment II');
const lab = ['Exp. I', 'Exp. II'];
[['MAE (TL)', [3699, 2430]], ['Median error (TL)', [2382, 971]], ['RMSE (TL)', [9372, 9190]]].forEach((m, i) => {
  s.addChart(pres.charts.BAR, [{ name: m[0], labels: lab, values: m[1] }], Object.assign({}, chartBase, { x: M + i * 3.0, y: 1.3, w: 2.9, h: 3.2, chartColors: [HX.accent1, HX.accent2], showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '#,##0', showLegend: false, showTitle: true, title: m[0], barGapWidthPct: 50, valAxisHidden: true, valGridLine: { style: 'none' } })); });
table(s, [['Metric', 'Exp. I', 'Exp. II', 'Change'], ['MAE', '3,699', '2,430', '34% better'], ['Median AE', '2,382', '971', '59% better'], ['MSE', '87.8 M', '84.5 M', '4% better'], ['RMSE', '9,372', '9,190', '2% better'], ['R²', '0.046', '0.082', '+0.036'], ['R² (log)', '−1.29', '0.50', '+1.79'], ['Time', '8.1 s', '0.9 s', '9× faster']], { x: 9.7, y: 1.3, w: 3.0, colW: [0.9, 0.65, 0.65, 0.8], fontSize: 11 });
txt(s, ['MAE and median error, which measure the typical listing, dropped clearly', 'R² and RMSE measure squared error, so they are very sensitive to a few extreme listings and changed little (next slide)'], { x: M, y: 4.8, w: 8.9, h: 2.0, fontSize: 15 });

s = content('Why did R² increase so little? Error analysis');
img(s, '19_hata_grafikleri', M, 1.3, 7.8, 2.8);
card(s, 8.7, 1.3, 4.0, 1.35, '77–87%', 'Share of squared error coming from the most expensive 1% of test listings', C.accent6);
card(s, 8.7, 2.8, 4.0, 1.35, '417,277 TL', 'Most expensive listing in the test set (median 3,710)', C.accent6);
txt(s, ['As required by the rubric, test rows were not deleted, so extreme prices stayed in the test set', 'Because the linear model learns on the log scale, it underestimates extreme listings; a single 417,000 TL listing alone adds billions of TL² to MSE', 'With the same model, excluding the most expensive 1% raises R² from −0.17 to 0.34 (for analysis only, not the main metric)', 'Conclusion: preprocessing greatly reduced the error on typical listings; a linear model has limited capacity to explain extreme prices'], { x: M, y: 4.4, w: W - 2 * M, h: 2.5, fontSize: 15 });

s = content('Comparison of training time and convergence');
img(s, '24_egitim_suresi', M, 1.3, 5.0, 3.5);
card(s, 6.0, 1.4, 3.2, 1.6, '8.1 s', 'Experiment I training time, did not converge in 20,000 iterations', C.accent1);
card(s, 9.5, 1.4, 3.2, 1.6, '0.9 s', 'Experiment II training time, converged', C.accent2);
txt(s, ['In Experiment II training became 9 times faster even though the number of features rose from 58 to 187', 'Why: coordinate descent progresses very slowly on unscaled data; columns of magnitude 10¹⁸ such as id make the steps unbalanced', 'After scaling all columns have similar magnitudes and the algorithm converges in a few hundred iterations', 'ROC and confusion matrix from classification do not exist in regression; their counterparts are the actual–predicted and error plots (previous slides)'], { x: 6.0, y: 3.2, w: 6.7, h: 3.7, fontSize: 14 });

// ================= 14. EXTRA EXPERIMENTS =================
section('Extra experiments', 'Contribution of each preprocessing step and comparison of alternative methods');
s = content('Extra experiment A: cumulative effect of preprocessing steps');
const ab = { labels: ['1 Original', '2 Cleaning', '3 Z-score', '4 Log target', '5 Integration', '6 Feature sel.', '7 PCA'] };
s.addChart(pres.charts.LINE, [{ name: 'MAE (TL)', labels: ab.labels, values: [3699, 2476, 2486, 2435, 2430, 2430, 2476] }, { name: 'Median error (TL)', labels: ab.labels, values: [2382, 1249, 1248, 972, 971, 971, 1012] }],
  Object.assign({}, chartBase, { x: M, y: 1.3, w: 7.2, h: 3.4, chartColors: [HX.accent1, HX.accent2], lineSize: 2, lineDataSymbol: 'circle', lineDataSymbolSize: 8, showLegend: true, legendPos: 'b', showTitle: true, title: 'Error (TL), lower is better', catAxisLabelFontSize: 10 }));
table(s, [['#', 'Step', 'MAE', 'R²', 'R² log'], ['1', 'Original (Experiment I)', '3,699', '0.046', '−1.29'], ['2', '+ Cleaning, feature extraction', '2,476', '0.112', '−0.55'], ['3', '+ Z-score', '2,486', '0.109', '−0.57'], ['4', '+ Log target', '2,435', '0.082', '0.50'], ['5', '+ Integration', '2,430', '0.082', '0.50'], ['6', '+ Feature selection (Exp. II)', '2,430', '0.082', '0.50'], ['7', '+ PCA (82 components)', '2,476', '0.073', '0.47']], { x: 8.0, y: 1.3, w: 4.7, colW: [0.3, 2.2, 0.75, 0.7, 0.75], fontSize: 11 });
txt(s, ['The biggest contribution comes from cleaning and feature extraction (MAE −33%)', 'The log transform improves the typical listing but lowers R² in TL: it underestimates extreme listings', 'Integration and feature selection kept performance while simplifying the model; PCA lost interpretability and slightly increased the error'], { x: M, y: 4.9, w: W - 2 * M, h: 2.0, fontSize: 14 });

s = content('Extra experiments B–D: normalization, imputation, outliers');
img(s, '22_yontem_karsilastirma', M, 1.3, W - 2 * M, 2.7);
txt(s, ['Normalization: MAD (2,423) and z-score (2,430) are best; decimal scaling is worst (2,868), because it shrinks all features a lot and the same alpha penalty acts relatively stronger on these small coefficients. Min-Max is sensitive to outliers.', 'Missing values: mean, median and KNN are almost identical (≈ 2,430). KNN took 34 s and iterative 177 s: the expensive methods brought no benefit on this data.', 'Outliers: not removing any is best on the test set (2,419). Removal makes train differ from test; the model never sees extreme prices. Z-score (173 removed) hurt less than IQR (719 removed).'], { x: M, y: 4.2, w: W - 2 * M, h: 2.7, fontSize: 14 });

s = content('Extra experiment E: target imbalance and training sample ratio');
img(s, '37_orneklem_orani', M, 1.3, 7.8, 3.1);
table(s, [['Train ratio', 'Listings', 'SRSWOR MAE', 'Stratified MAE'], ['5%', '941', '2,485', '2,498'], ['10%', '1,883', '2,464', '2,458'], ['25%', '4,707', '2,457', '2,436'], ['50%', '9,414', '2,438', '2,429'], ['100%', '18,827', '2,430', '2,430']], { x: 8.7, y: 1.3, w: 4.0, colW: [1.0, 0.9, 1.05, 1.05], fontSize: 12 });
txt(s, ['Regression has no class imbalance, but the target is imbalanced: expensive listings are rare. So instead of the "undersampling" used in classification, stratified sampling by price band was compared with simple random sampling (SRSWOR)', 'Even with 25% of train, MAE worsens by only 1%: Elastic Net has few parameters and does not need much data (data reduction 5.8)', 'At 10% and above, stratified sampling beats SRSWOR every time: it preserves the rare expensive band'], { x: M, y: 4.6, w: W - 2 * M, h: 2.3, fontSize: 14 });

// ================= 15. CODE =================
section('Source code', 'Key sections');
s = content('Code: leakage-free Pipeline (deney2.py)');
const code1 = "num = Pipeline([('imp', SimpleImputer(strategy='median', add_indicator=True)),\n                ('scale', StandardScaler())])\ncat = Pipeline([('imp', SimpleImputer(strategy='most_frequent')),\n                ('ohe', OneHotEncoder(handle_unknown='infrequent_if_exist',\n                                      min_frequency=30))])\npre = ColumnTransformer([('num', num, num_cols), ('cat', cat, CAT)])\nreg = TransformedTargetRegressor(regressor=ElasticNet(alpha=0.01, l1_ratio=0.5),\n                                 func=np.log1p, inverse_func=np.expm1)\npipe = Pipeline([('pre', pre), ('var', VarianceThreshold(0.0)), ('model', reg)])\npipe.fit(X_train, y_train)      # all learning on train only\npred = pipe.predict(X_test)     # test gets transform only";
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 1.3, w: 8.4, h: 4.6, fill: { color: '1A1F36' }, line: { color: '1A1F36' }, rectRadius: 0.08, objectName: 'kod_kutusu' });
s.addText(code1, { isTextBox: true, x: M + 0.2, y: 1.45, w: 8.0, h: 4.35, fontSize: 12, fontFace: 'Courier New', color: 'E6EAF5', valign: 'top', margin: 0 });
txt(s, ['ColumnTransformer: different processing for numeric and categorical columns', 'add_indicator=True: adds which values were missing as a separate feature', 'min_frequency=30: merges rare categories', 'TransformedTargetRegressor: trains on the log scale, converts predictions back to TL', 'VarianceThreshold: drops constant columns'], { x: 9.2, y: 1.4, w: 3.5, h: 5.4, fontSize: 13 });

s = content('Code: price parsing and feature extraction (preprocess.py)');
const code2 = "def parse_price(s):              # '$4,736.32' -> 4736.32\n    return s.str.replace(r'[$,]', '', regex=True).astype(float)\n\ndef parse_bathrooms(s):          # '1.5 shared baths' -> (1.5, 1)\n    s = s.fillna('').str.lower()\n    n = s.str.extract(r'(\\d+(?:\\.\\d+)?)')[0].astype(float)\n    n = n.where(~s.str.contains('half'), 0.5)\n    shared = s.str.contains('shared').astype(int)\n    return n, shared\n\ndef train_row_filter(tr):        # applied to train ONLY\n    tr = tr.drop_duplicates(subset=[...])\n    y = np.log1p(tr['target'])\n    q1, q3 = y.quantile([.25, .75]); iqr = q3 - q1\n    return tr[y.between(q1 - 1.5*iqr, q3 + 1.5*iqr)]";
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 1.3, w: 8.4, h: 4.6, fill: { color: '1A1F36' }, line: { color: '1A1F36' }, rectRadius: 0.08, objectName: 'kod_kutusu' });
s.addText(code2, { isTextBox: true, x: M + 0.2, y: 1.45, w: 8.0, h: 4.35, fontSize: 12, fontFace: 'Courier New', color: 'E6EAF5', valign: 'top', margin: 0 });
txt(s, ['Cleaning currency signs and thousands separators with regex', 'Extracting numbers and categories from free text', 'IQR fences are computed from train; test rows are not touched', 'Files: common.py, preprocess.py, deney1.py, deney2.py, ek_deneyler.py, istatistik.py, gorsellestirme.py, benzerlik.py, ayriklastirma_indirgeme.py'], { x: 9.2, y: 1.4, w: 3.5, h: 5.4, fontSize: 13 });

s = content('Code: data integration and cleaning (preprocess.py)');
const code3 = "def reviews_features():            # reviews -> summary per listing\n    r = pd.read_csv(DATA + 'reviews.csv.gz')\n    r = r[pd.to_datetime(r['date']) <= SNAPSHOT]       # no future information\n    r = r.drop_duplicates(['listing_id', 'reviewer_id', 'comments'])\n    txt = clean_text(r['comments'])                    # HTML, emoji cleaning\n    g = r.assign(len=txt.str.len()).groupby('listing_id')\n    return pd.DataFrame({'rev_avg_len': g['len'].mean(), ...})\n\ndef calendar_features():           # calendar -> summary per listing\n    c = pd.read_csv(DATA + 'calendar.csv.gz')\n    bad = c['minimum_nights'] > c['maximum_nights']    # inconsistency\n    c.loc[bad, ['minimum_nights', 'maximum_nights']] = \\\n        c.loc[bad, ['maximum_nights', 'minimum_nights']].values\n    return c.groupby('listing_id')['avail'].mean()\n\n# engineer(): fix erroneous entries\nout.loc[out['bedrooms'] > out['accommodates'], 'bedrooms'] = np.nan\nout['minimum_nights'] = out['minimum_nights'].clip(upper=365)\nX = X.join(df[['id']].join(rev, on='id'))        # schema integration (id)";
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 1.3, w: 8.4, h: 5.5, fill: { color: '1A1F36' }, line: { color: '1A1F36' }, rectRadius: 0.08, objectName: 'kod_kutusu' });
s.addText(code3, { isTextBox: true, x: M + 0.2, y: 1.4, w: 8.0, h: 5.3, fontSize: 11, fontFace: 'Courier New', color: 'E6EAF5', valign: 'top', margin: 0 });
txt(s, ['Aggregation: millions of rows reduced to a few features per listing', 'Only reviews up to the snapshot date: to avoid seeing the future', 'Duplicate reviews removed, text noise cleaned', 'Calendar min > max inconsistency fixed', 'Impossible values set to NaN, then filled with the train median', 'Join: listings.id ↔ listing_id'], { x: 9.2, y: 1.4, w: 3.5, h: 5.4, fontSize: 13 });

// ================= 16. CONCLUSION =================
section('Results and evaluation');
s = content('Results and evaluation');
card(s, M, 1.4, 3.9, 1.6, '−34%', 'MAE: 3,699 → 2,430 TL', C.accent2);
card(s, 4.7, 1.4, 3.9, 1.6, '−59%', 'Median error: 2,382 → 971 TL', C.accent2);
card(s, 8.8, 1.4, 3.9, 1.6, '−1.29 → 0.50', 'R² (log price)', C.accent2);
txt(s, ['With the same model and parameters, preprocessing cut the prediction error of the typical listing by more than half', 'Most effective steps: data cleaning and feature extraction, followed by the log transform of the target', 'R² (TL) rose only slightly: extreme prices left in the test set dominate the squared error; a linear model cannot explain these extremes', 'Not every method helped: outlier removal, PCA and expensive imputation methods did not improve performance on this data. The reasons were measured and shown', 'Limitations: a single snapshot, a linear model, and missing price drivers such as photos and seasonality'], { x: M, y: 3.3, w: W - 2 * M, h: 3.6, fontSize: 15 });

// ================= 17. REFERENCES =================
s = content('References');
txt(s, ['Inside Airbnb. Istanbul, Marmara, Turkey, 25 September 2026. https://insideairbnb.com/get-the-data/ (CC BY 4.0)',
  'Han, J., Pei, J., Tong, H. (2022). Data Mining: Concepts and Techniques, 4th ed. Morgan Kaufmann',
  'Zou, H., Hastie, T. (2005). Regularization and variable selection via the elastic net. Journal of the Royal Statistical Society B, 67(2), 301–320',
  'Pedregosa, F. et al. (2011). Scikit-learn: Machine Learning in Python. JMLR 12, 2825–2830',
  'Gower, J. C. (1971). A general coefficient of similarity and some of its properties. Biometrics 27(4), 857–871',
  'Kerber, R. (1992). ChiMerge: Discretization of numeric attributes. AAAI-92',
  'Libraries: pandas, numpy, scikit-learn, scipy, matplotlib, wordcloud, squarify, networkx, shapely'], { x: M, y: 1.4, w: W - 2 * M, h: 5.4, fontSize: 15 });

(async () => {
  const out = '/home/user/proj/deck/airbnb_istanbul_presentation_EN.pptx';
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log('written', out);
})();
