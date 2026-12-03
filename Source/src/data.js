// Static, data-driven definitions (add entries here without touching the engine).
export const RES = [ // id, price, color
  {id: 'oil', p: 1.5, c: '#2b2b2b'}, {id: 'gas', p: 1.0, c: '#5fb4d6'}, {id: 'coal', p: .6, c: '#6b5b4b'}, {id: 'iron', p: .8, c: '#a05a3a'},
  {id: 'gold', p: 2.2, c: '#e6c14a'}, {id: 'uranium', p: 2.0, c: '#7bd34a'}, {id: 'copper', p: 1.1, c: '#d9803a'}, {id: 'aluminum', p: .9, c: '#b8c4cc'},
  {id: 'timber', p: .5, c: '#2f7d3a'}, {id: 'food', p: .7, c: '#d8c94a'}, {id: 'rare', p: 2.5, c: '#b45fd6'}];
export const TERR = [null, // 1..7
  {id: 'plains', def: 1.0, c: [150, 190, 90]}, {id: 'forest', def: 1.15, c: [60, 130, 70]}, {id: 'desert', def: 1.05, c: [222, 196, 130]},
  {id: 'mountains', def: 1.4, c: [130, 110, 95]}, {id: 'arctic', def: 1.1, c: [232, 238, 245]}, {id: 'jungle', def: 1.25, c: [30, 110, 60]}, {id: 'steppe', def: 1.0, c: [190, 190, 100]}];
export const GOV = { // stab base, econ mult, manpower mult, research mult
  democracy: {s: 4, e: 1.04, m: .9, r: 1.1}, republic: {s: 2, e: 1.02, m: 1, r: 1.05}, monarchy: {s: 3, e: .98, m: 1.05, r: .95}, constmon: {s: 4, e: 1.03, m: .95, r: 1.05},
  dictatorship: {s: -2, e: .97, m: 1.2, r: .9}, military: {s: -3, e: .95, m: 1.35, r: .85}, socialist: {s: 2, e: .96, m: 1.15, r: 1.0}, federal: {s: 3, e: 1.03, m: .95, r: 1.05},
  theocracy: {s: 0, e: .94, m: 1.1, r: .8}, tribal: {s: -4, e: .88, m: 1.1, r: .7}};
export const POLICY = { // economic policies: income, growth, stability, industry, trade, mil
  mixed: {i: 1, g: 1, s: 0, t: 1, m: 1}, free: {i: 1.04, g: 1.15, s: -2, t: 1.1, m: 1}, state: {i: .96, g: .9, s: 3, t: .95, m: 1}, industrial: {i: 1, g: 1.2, s: -1, t: 1, m: 1.05},
  agri: {i: .98, g: 1.0, s: 2, t: 1, m: 1}, export: {i: 1, g: 1.05, s: 0, t: 1.35, m: 1}, import: {i: .99, g: .95, s: 1, t: .7, m: 1}, military: {i: .94, g: .9, s: -2, t: 1, m: 1.3}};
export const UNITS = { // atk, def, recruit $B per 1k, upkeep $B/yr per 1k, req [branch,level]
  inf: {a: 1, d: 1, c: .2, u: .15, r: null}, art: {a: 2, d: 1, c: .6, u: .25, r: ['mil', 1]}, arm: {a: 3.2, d: 2, c: .9, u: .35, r: ['mil', 2]},
  air: {a: 3.8, d: .5, c: 1.5, u: .6, r: ['avi', 1]}, nav: {a: 2.5, d: 1.2, c: 2, u: .5, r: ['nav', 1]}};
export const UK = ['inf', 'art', 'arm', 'air', 'nav'];
export const BR = ['mil', 'eco', 'ind', 'agr', 'nav', 'avi', 'com', 'med', 'ene', 'sci'];
export const TECH = { // 5 levels per branch: [en, fa]
  mil: [['Drill & Doctrine', 'آموزش و دکترین'], ['Field Artillery', 'توپخانهٔ صحرایی'], ['Armored Warfare', 'جنگ زرهی'], ['Combined Arms', 'نبرد ترکیبی'], ['Precision Strike', 'ضربهٔ دقیق']],
  eco: [['Banking', 'نظام بانکی'], ['Stock Exchange', 'بورس'], ['Central Bank', 'بانک مرکزی'], ['Global Markets', 'بازارهای جهانی'], ['Digital Economy', 'اقتصاد دیجیتال']],
  ind: [['Steam Power', 'نیروی بخار'], ['Assembly Lines', 'خط تولید'], ['Heavy Industry', 'صنایع سنگین'], ['Automation', 'خودکارسازی'], ['Smart Factories', 'کارخانهٔ هوشمند']],
  agr: [['Crop Rotation', 'تناوب کشت'], ['Irrigation', 'آبیاری'], ['Fertilizers', 'کودهای شیمیایی'], ['Mechanized Farming', 'کشاورزی مکانیزه'], ['Bio-Engineering', 'زیست‌فناوری']],
  nav: [['Coastal Fleet', 'ناوگان ساحلی'], ['Steel Warships', 'ناوهای فولادی'], ['Submarines', 'زیردریایی‌ها'], ['Carrier Groups', 'گروه‌های ناو'], ['Blue-Water Navy', 'نیروی دریایی اقیانوسی']],
  avi: [['Early Aviation', 'هوانوردی اولیه'], ['Fighter Aircraft', 'جنگنده‌ها'], ['Strategic Bombers', 'بمب‌افکن‌های راهبردی'], ['Jet Engines', 'موتور جت'], ['Drone Warfare', 'جنگ پهپادی']],
  com: [['Telegraph', 'تلگراف'], ['Radio', 'رادیو'], ['Telephone Network', 'شبکهٔ تلفن'], ['Satellites', 'ماهواره‌ها'], ['Global Internet', 'اینترنت جهانی']],
  med: [['Sanitation', 'بهداشت عمومی'], ['Vaccines', 'واکسن‌ها'], ['Hospitals', 'بیمارستان‌های مدرن'], ['Antibiotics', 'آنتی‌بیوتیک‌ها'], ['Genomic Medicine', 'پزشکی ژنومی']],
  ene: [['Coal Power', 'نیروگاه زغالی'], ['Oil Refining', 'پالایش نفت'], ['Hydro Power', 'برق‌آبی'], ['Nuclear Power', 'انرژی هسته‌ای'], ['Renewables', 'انرژی‌های تجدیدپذیر']],
  sci: [['Academies', 'فرهنگستان‌ها'], ['Universities', 'دانشگاه‌ها'], ['Research Labs', 'آزمایشگاه‌های پژوهشی'], ['Supercomputing', 'ابررایانه‌ها'], ['Artificial Intelligence', 'هوش مصنوعی']]};
export const BRN = {mil: ['Military', 'نظامی'], eco: ['Economic', 'اقتصادی'], ind: ['Industrial', 'صنعتی'], agr: ['Agricultural', 'کشاورزی'], nav: ['Naval', 'دریایی'], avi: ['Aviation', 'هوایی'], com: ['Communication', 'ارتباطات'], med: ['Medical', 'پزشکی'], ene: ['Energy', 'انرژی'], sci: ['Scientific Research', 'پژوهش علمی']};
export const BLD = { // cost $B (x wage), months, upkeep $B/yr
  factory: {c: 6, t: 6, u: .3}, farm: {c: 3, t: 4, u: .15}, mine: {c: 4, t: 5, u: .2}, power: {c: 8, t: 8, u: .4}, port: {c: 5, t: 6, u: .25}, airport: {c: 7, t: 8, u: .35},
  rail: {c: 6, t: 8, u: .2}, road: {c: 3, t: 4, u: .1}, univ: {c: 8, t: 10, u: .4}, lab: {c: 12, t: 12, u: .6}, hosp: {c: 5, t: 6, u: .3}, barracks: {c: 4, t: 4, u: .3},
  base: {c: 8, t: 8, u: .5}, fort: {c: 5, t: 6, u: .25}, navalbase: {c: 9, t: 8, u: .5}, trade: {c: 6, t: 6, u: .2}};
export const BLN = {factory: ['Factory', 'کارخانه'], farm: ['Farm', 'مزرعه'], mine: ['Mine', 'معدن'], power: ['Power Plant', 'نیروگاه'], port: ['Port', 'بندر'], airport: ['Airport', 'فرودگاه'], rail: ['Railway', 'راه‌آهن'], road: ['Road Network', 'شبکهٔ جاده'], univ: ['University', 'دانشگاه'], lab: ['Research Center', 'مرکز پژوهشی'], hosp: ['Hospital', 'بیمارستان'], barracks: ['Barracks', 'پادگان'], base: ['Military Base', 'پایگاه نظامی'], fort: ['Fort', 'دژ'], navalbase: ['Naval Base', 'پایگاه دریایی'], trade: ['Trade Center', 'مرکز تجاری']};
export const PERS = ['aggressive', 'defensive', 'diplomatic', 'expansionist', 'economic', 'isolationist', 'balanced', 'opportunistic'];
export const PERSN = {aggressive: ['Aggressive', 'تهاجمی'], defensive: ['Defensive', 'تدافعی'], diplomatic: ['Diplomatic', 'دیپلمات'], expansionist: ['Expansionist', 'توسعه‌طلب'], economic: ['Economic Focused', 'اقتصادمحور'], isolationist: ['Isolationist', 'انزواطلب'], balanced: ['Balanced', 'متوازن'], opportunistic: ['Opportunistic', 'فرصت‌طلب']};
export const GOVN = {democracy: ['Democracy', 'دموکراسی'], republic: ['Republic', 'جمهوری'], monarchy: ['Monarchy', 'پادشاهی'], constmon: ['Constitutional Monarchy', 'پادشاهی مشروطه'], dictatorship: ['Dictatorship', 'دیکتاتوری'], military: ['Military Government', 'حکومت نظامی'], socialist: ['Socialist State', 'دولت سوسیالیستی'], federal: ['Federal Republic', 'جمهوری فدرال'], theocracy: ['Theocracy', 'حکومت دینی'], tribal: ['Tribal Government', 'حکومت قبیله‌ای']};
export const POLN = {mixed: ['Mixed Economy', 'اقتصاد مختلط'], free: ['Free Market', 'بازار آزاد'], state: ['State Economy', 'اقتصاد دولتی'], industrial: ['Industrial Development', 'توسعهٔ صنعتی'], agri: ['Agricultural Development', 'توسعهٔ کشاورزی'], export: ['Export-Oriented', 'صادرات‌محور'], import: ['Import Reduction', 'کاهش واردات'], military: ['Military Economy', 'اقتصاد نظامی']};
export const CONT = {AS: ['Asia', 'آسیا'], EU: ['Europe', 'اروپا'], AF: ['Africa', 'آفریقا'], NA: ['North America', 'آمریکای شمالی'], SA: ['South America', 'آمریکای جنوبی'], OC: ['Oceania', 'اقیانوسیه']};
// Curated approximate 2024-25 figures: [popM, gdp $B, military 0-100, gov, personality]. Others are derived procedurally.
export const CD = {
  'United States of America': [335, 27000, 100, 'federal', 'balanced'], China: [1410, 18000, 92, 'socialist', 'expansionist'], India: [1430, 3900, 80, 'federal', 'balanced'], Russia: [144, 2000, 90, 'dictatorship', 'aggressive'],
  Brazil: [216, 2200, 46, 'federal', 'balanced'], Japan: [124, 4200, 62, 'constmon', 'defensive'], Germany: [84, 4500, 58, 'federal', 'economic'], 'United Kingdom': [68, 3300, 66, 'constmon', 'diplomatic'], France: [68, 3100, 70, 'republic', 'diplomatic'],
  Italy: [59, 2300, 48, 'republic', 'balanced'], Canada: [40, 2100, 42, 'constmon', 'diplomatic'], Australia: [26, 1700, 40, 'constmon', 'defensive'], 'South Korea': [52, 1700, 70, 'republic', 'defensive'], Mexico: [129, 1800, 38, 'federal', 'balanced'],
  Indonesia: [277, 1400, 44, 'republic', 'balanced'], Turkey: [85, 1100, 64, 'republic', 'opportunistic'], 'Saudi Arabia': [36, 1100, 52, 'monarchy', 'diplomatic'], Iran: [89, 400, 58, 'theocracy', 'aggressive'], Israel: [9.8, 510, 66, 'democracy', 'defensive'],
  Egypt: [112, 400, 48, 'republic', 'balanced'], Pakistan: [240, 350, 58, 'republic', 'defensive'], Nigeria: [224, 360, 28, 'federal', 'balanced'], 'South Africa': [60, 380, 34, 'republic', 'diplomatic'], Argentina: [46, 640, 30, 'federal', 'isolationist'],
  Spain: [48, 1600, 44, 'constmon', 'balanced'], Poland: [37, 810, 50, 'republic', 'defensive'], Ukraine: [37, 180, 56, 'republic', 'defensive'], Netherlands: [17.6, 1100, 32, 'constmon', 'economic'], Sweden: [10.5, 590, 34, 'constmon', 'diplomatic'],
  Switzerland: [8.8, 880, 26, 'federal', 'isolationist'], Norway: [5.5, 485, 28, 'constmon', 'defensive'], 'North Korea': [26, 30, 54, 'dictatorship', 'aggressive'], Vietnam: [99, 430, 46, 'socialist', 'defensive'], Thailand: [72, 520, 38, 'constmon', 'balanced'],
  Philippines: [117, 440, 30, 'republic', 'balanced'], Iraq: [45, 270, 38, 'republic', 'balanced'], Kazakhstan: [20, 260, 32, 'republic', 'balanced'], Ethiopia: [126, 160, 34, 'federal', 'balanced'], Greece: [10.4, 240, 42, 'republic', 'defensive'],
  Colombia: [52, 360, 36, 'republic', 'balanced'], Venezuela: [29, 100, 32, 'republic', 'balanced'], Cuba: [11, 110, 28, 'socialist', 'isolationist'], 'United Arab Emirates': [10, 510, 40, 'monarchy', 'economic'], Taiwan: [23.5, 790, 58, 'democracy', 'defensive'],
  Syria: [23, 15, 30, 'dictatorship', 'defensive'], Afghanistan: [41, 17, 20, 'theocracy', 'isolationist'], Algeria: [45, 240, 42, 'republic', 'balanced'], Morocco: [37, 140, 36, 'monarchy', 'balanced'], Chile: [19.6, 340, 32, 'republic', 'balanced'],
  Belarus: [9.2, 72, 34, 'dictatorship', 'defensive'], 'New Zealand': [5.2, 250, 22, 'constmon', 'diplomatic'], Malaysia: [34, 430, 34, 'constmon', 'balanced'], Bangladesh: [173, 450, 34, 'republic', 'balanced'], Ireland: [5.3, 550, 18, 'republic', 'diplomatic']};
export const BLOCS = [ // generic names (no real organisations)
  {id: 'atl', en: 'Atlantic Alliance', fa: 'اتحاد اتلانتیک', m: ['United States of America', 'Canada', 'United Kingdom', 'France', 'Germany', 'Italy', 'Spain', 'Poland', 'Netherlands', 'Norway', 'Denmark', 'Belgium', 'Portugal', 'Greece', 'Turkey', 'Romania', 'Czechia', 'Hungary', 'Bulgaria', 'Lithuania', 'Latvia', 'Estonia', 'Finland', 'Sweden']},
  {id: 'eur', en: 'Eurasian Pact', fa: 'پیمان اوراسیا', m: ['Russia', 'Belarus', 'Kazakhstan', 'Kyrgyzstan', 'Tajikistan', 'Armenia']},
  {id: 'pac', en: 'Pacific Partnership', fa: 'مشارکت اقیانوس آرام', m: ['Japan', 'South Korea', 'Australia', 'New Zealand', 'Philippines']},
  {id: 'gulf', en: 'Gulf Council', fa: 'شورای خلیج', m: ['Saudi Arabia', 'United Arab Emirates', 'Qatar', 'Kuwait', 'Bahrain', 'Oman']},
  {id: 'asia', en: 'Asian Concord', fa: 'وفاق آسیایی', m: ['China', 'North Korea', 'Cambodia', 'Laos', 'Myanmar']}];
export const RIVALS = [['India', 'Pakistan'], ['Iran', 'Israel'], ['North Korea', 'South Korea'], ['China', 'Taiwan'], ['Saudi Arabia', 'Iran'], ['Russia', 'Ukraine'], ['China', 'India'], ['Greece', 'Turkey'], ['Ethiopia', 'Eritrea'], ['Algeria', 'Morocco'], ['Armenia', 'Azerbaijan'], ['Japan', 'North Korea'], ['Russia', 'Poland'], ['Egypt', 'Ethiopia'], ['Venezuela', 'Colombia'], ['Thailand', 'Cambodia']];
export const COLOR_OVERRIDE = {};
// Events: cond(c,G) -> bool, w weight; choices fx(c,G,api) mutate state
export const EVENTS = [
  {id: 'crisis', w: 3, cond: (c) => c.money < 0 || c.stab < 38, en: ['Economic Crisis', '{c} faces a budget crisis. Markets are nervous and the treasury is stretched.'], fa: ['بحران اقتصادی', 'بودجهٔ {c} دچار بحران شده است. بازارها نگران‌اند و خزانه تحت فشار است.'],
    ch: [{en: 'Raise taxes', fa: 'افزایش مالیات', fx: (c) => { c.tax = Math.min(.5, c.tax + .03); c.stab -= 4; }}, {en: 'Cut military spending', fa: 'کاهش هزینه‌های نظامی', fx: (c, G, A) => { A.cutArmy(c, .12); c.stab -= 1; c.money += 2 + c.rev * .5; }}, {en: 'Take a loan', fa: 'دریافت وام', fx: (c) => { const v = c.rev * 3; c.money += v; c.debt += v * 1.2; }}]},
  {id: 'resource', w: 2, cond: (c) => c.pl.length > 0, en: ['Resource Discovery', 'Surveyors found rich deposits in {c}. How will you exploit them?'], fa: ['کشف منابع', 'زمین‌شناسان ذخایر غنی‌ای در {c} یافتند. چگونه از آن بهره می‌برید؟'],
    ch: [{en: 'Invest in extraction', fa: 'سرمایه‌گذاری در استخراج', fx: (c, G, A) => { c.money -= c.rev * 1.2; A.richen(c); }}, {en: 'Sell exploration rights', fa: 'فروش حق اکتشاف', fx: (c) => { c.money += c.rev * 2.5; c.stab -= 1; }}]},
  {id: 'quake', w: 1.5, cond: () => true, en: ['Natural Disaster', 'A severe disaster struck a region of {c}.'], fa: ['بلای طبیعی', 'یک بلای طبیعی شدید ناحیه‌ای از {c} را درنوردید.'],
    ch: [{en: 'Emergency aid', fa: 'کمک اضطراری', fx: (c) => { c.money -= c.rev * .8; c.stab += 2; }}, {en: 'Minimal response', fa: 'واکنش حداقلی', fx: (c, G, A) => { c.stab -= 6; A.popHit(c, .01); }}]},
  {id: 'tech', w: 1.5, cond: (c) => c.pl.length > 0, en: ['Technological Breakthrough', 'Engineers in {c} report a major breakthrough.'], fa: ['جهش فناوری', 'مهندسان {c} از یک دستاورد بزرگ خبر می‌دهند.'],
    ch: [{en: 'Fund further research', fa: 'تأمین مالی پژوهش بیشتر', fx: (c) => { c.money -= c.rev * .5; c.res.prog += 60; }}, {en: 'License the patents', fa: 'فروش امتیاز اختراع', fx: (c) => { c.money += c.rev * 1.5; }}]},
  {id: 'protest', w: 2.5, cond: (c) => c.stab < 50, en: ['Mass Protests', 'Crowds fill the streets of {c} demanding change.'], fa: ['اعتراضات گسترده', 'جمعیت در خیابان‌های {c} خواستار تغییر است.'],
    ch: [{en: 'Grant concessions', fa: 'اعطای امتیاز', fx: (c) => { c.soc = Math.min(3, c.soc + 1); c.stab += 5; }}, {en: 'Crack down', fa: 'سرکوب', fx: (c) => { c.sec = Math.min(3, c.sec + 1); c.stab -= 2; c.libertyHit = 1; }}, {en: 'Ignore it', fa: 'نادیده گرفتن', fx: (c) => { c.stab -= 7; }}]},
  {id: 'border', w: 1.5, cond: (c, G, A) => A.neighbors(c).length > 0, en: ['Border Incident', 'A skirmish on the border of {c} raises tensions with a neighbour.'], fa: ['حادثهٔ مرزی', 'درگیری در مرز {c} تنش با یکی از همسایگان را بالا برده است.'],
    ch: [{en: 'Diplomatic protest', fa: 'اعتراض دیپلماتیک', fx: (c, G, A) => { A.relNeighbor(c, 4); }}, {en: 'Mobilize troops', fa: 'بسیج نیروها', fx: (c, G, A) => { A.mobilize(c, .05); A.relNeighbor(c, -8); }}]},
  {id: 'scandal', w: 1.5, cond: () => true, en: ['Corruption Scandal', 'A corruption scandal engulfs the government of {c}.'], fa: ['رسوایی فساد', 'رسوایی فساد دولت {c} را فرا گرفته است.'],
    ch: [{en: 'Launch an investigation', fa: 'آغاز تحقیقات', fx: (c) => { c.stab += 2; c.money -= c.rev * .2; }}, {en: 'Cover it up', fa: 'سرپوش گذاشتن', fx: (c) => { c.stab -= 3; c.money += c.rev * .3; }}]},
  {id: 'pandemic', w: 1, cond: () => true, en: ['Epidemic Outbreak', 'A dangerous epidemic spreads through {c}.'], fa: ['شیوع بیماری', 'یک بیماری خطرناک در {c} در حال گسترش است.'],
    ch: [{en: 'Strict lockdown', fa: 'قرنطینهٔ سخت', fx: (c) => { c.money -= c.rev * 1.0; c.stab -= 2; }}, {en: 'Keep economy open', fa: 'باز نگه‌داشتن اقتصاد', fx: (c, G, A) => { A.popHit(c, .012); c.stab -= 3; }}]},
  {id: 'harvest', w: 1.5, cond: () => true, en: ['Bumper Harvest', 'Farms across {c} report record yields.'], fa: ['برداشت فراوان', 'مزارع سراسر {c} رکورد برداشت ثبت کرده‌اند.'],
    ch: [{en: 'Export the surplus', fa: 'صادرات مازاد', fx: (c) => { c.money += c.rev * 1.0; }}, {en: 'Stockpile for hard times', fa: 'ذخیره‌سازی', fx: (c) => { c.stab += 3; }}]},
  {id: 'separ', w: 2, cond: (c) => c.stab < 45 && c.pl.length > 3, en: ['Separatist Movement', 'A separatist movement grows in a province of {c}.'], fa: ['جنبش جدایی‌طلب', 'جنبشی جدایی‌طلب در یکی از استان‌های {c} رشد می‌کند.'],
    ch: [{en: 'Offer autonomy', fa: 'پیشنهاد خودمختاری', fx: (c, G, A) => { A.calmWorst(c, 25); c.stab += 2; }}, {en: 'Suppress it', fa: 'سرکوب', fx: (c, G, A) => { c.stab -= 3; A.calmWorst(c, 10); c.money -= c.rev * .4; }}]},
  {id: 'invest', w: 1.5, cond: () => true, en: ['Foreign Investment Offer', 'Foreign investors want to build industry in {c}.'], fa: ['پیشنهاد سرمایه‌گذاری خارجی', 'سرمایه‌گذاران خارجی می‌خواهند در {c} صنعت بسازند.'],
    ch: [{en: 'Accept', fa: 'پذیرش', fx: (c, G, A) => { c.money += c.rev * 1.2; A.devBoost(c, 3); }}, {en: 'Decline', fa: 'رد کردن', fx: (c) => { c.stab += 1; }}]},
  {id: 'coup', w: 1.5, cond: (c) => c.stab < 32 && ['dictatorship', 'military', 'monarchy', 'theocracy'].includes(c.gov), en: ['Coup Attempt', 'Officers in {c} plot to seize power.'], fa: ['تلاش برای کودتا', 'افسران {c} برای تصاحب قدرت توطئه می‌کنند.'],
    ch: [{en: 'Purge the plotters', fa: 'پاکسازی توطئه‌گران', fx: (c, G, A) => { c.stab += 4; A.cutArmy(c, .05); }}, {en: 'Reform the system', fa: 'اصلاح نظام', fx: (c) => { c.gov = 'republic'; c.stab += 6; }}]},
  {id: 'pride', w: 1.2, cond: (c) => c.exh < 20, en: ['National Celebration', 'A national celebration lifts the spirits of {c}.'], fa: ['جشن ملی', 'یک جشن ملی روحیهٔ مردم {c} را بالا می‌برد.'],
    ch: [{en: 'Military parade', fa: 'رژهٔ نظامی', fx: (c, G, A) => { A.moraleAll(c, 8); c.money -= c.rev * .2; }}, {en: 'Public festival', fa: 'جشن عمومی', fx: (c) => { c.stab += 3; c.money -= c.rev * .2; }}]},
  {id: 'recession', w: 0.7, glob: 1, cond: () => true, en: ['Global Recession', 'A worldwide recession hits trade and incomes in {c}.'], fa: ['رکود جهانی', 'رکود جهانی تجارت و درآمدها را در {c} کاهش می‌دهد.'],
    ch: [{en: 'Stimulus package', fa: 'بستهٔ محرک', fx: (c) => { c.money -= c.rev * 1.5; c.stab += 2; }}, {en: 'Austerity', fa: 'ریاضت', fx: (c) => { c.stab -= 4; c.money += c.rev * .5; }}]}];
export const ACH = [
  ['first', 'First Conquest', 'اولین فتح', 'Occupy an enemy province.', 'یک استان دشمن را اشغال کن.'], ['rich', 'Economic Superpower', 'ابرقدرت اقتصادی', 'Reach the top 3 GDP.', 'به سه اقتصاد برتر برس.'],
  ['dom', 'World Dominator', 'فرمانروای جهان', 'Own 50% of all provinces.', 'مالک ۵۰٪ استان‌ها شو.'], ['dip', 'Diplomatic Master', 'استاد دیپلماسی', 'Sign 3 new alliances.', 'سه اتحاد جدید ببند.'],
  ['ind', 'Industrial Revolution', 'انقلاب صنعتی', 'Complete 10 research projects.', '۱۰ پروژهٔ پژوهشی را کامل کن.'], ['peace', 'Peacekeeper', 'صلح‌بان', 'Survive 5 years without war.', '۵ سال بدون جنگ دوام بیاور.'],
  ['tech', 'Technological Leader', 'پیشگام فناوری', 'Research a technology to level 5.', 'فناوری‌ای را تا سطح ۵ پژوهش کن.'], ['cont', 'Unification of a Continent', 'یکپارچه‌سازی قاره', 'Own 70% of a continent.', 'مالک ۷۰٪ یک قاره شو.'],
  ['surv', 'Against All Odds', 'برخلاف همهٔ شرایط', 'Win as an Expert-difficulty country.', 'با کشوری در سطح «استاد» پیروز شو.'], ['army', 'Million Strong', 'یک میلیون سرباز', 'Field 1,000 units (1M troops).', '۱۰۰۰ یگان (یک میلیون سرباز) داشته باش.']];
export const VICT = [['dom', 'World Conquest: own 60% of all provinces', 'تسخیر جهان: مالکیت ۶۰٪ استان‌ها'], ['eco', 'Economic Power: become #1 in GDP', 'قدرت اقتصادی: رتبهٔ اول تولید ناخالص'], ['mil', 'Military Power: become #1 in military strength', 'قدرت نظامی: رتبهٔ اول قدرت نظامی'], ['reg', 'Regional Order: own 70% of your continent', 'نظم منطقه‌ای: مالکیت ۷۰٪ قارهٔ خود'], ['surv', 'Survival: keep your country until 2075', 'بقا: حفظ کشور تا سال ۲۰۷۵'], ['free', 'Free Play: no victory condition', 'بازی آزاد: بدون شرط پیروزی']];
