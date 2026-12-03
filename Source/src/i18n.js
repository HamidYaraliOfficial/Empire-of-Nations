// Localization: English phrases are keys; Persian lives in fa.js. Country names below.
import {FA} from './fa.js';
let lang = 'fa';
export const getLang = () => lang;
export const setLang = l => { lang = l; };
export const t = (s, ...a) => { let r = lang === 'fa' && FA[s] !== undefined ? FA[s] : s; if (a.length) r = r.replace(/\{(\d)\}/g, (m, i) => a[i] !== undefined ? a[i] : m); return r; };
const num = '۰۱۲۳۴۵۶۷۸۹';
export const fnum = s => { s = String(s); return lang === 'fa' && /\d/.test(s) ? '\u200E' + s.replace(/\d/g, d => num[d]) + '\u200E' : s; };
const CF = {
  'Zimbabwe': 'زیمبابوه', 'Zambia': 'زامبیا', 'Yemen': 'یمن', 'Vietnam': 'ویتنام', 'Venezuela': 'ونزوئلا', 'Vanuatu': 'وانواتو', 'Uzbekistan': 'ازبکستان', 'Uruguay': 'اروگوئه', 'Puerto Rico': 'پورتوریکو',
  'United States of America': 'ایالات متحده', 'Falkland Is.': 'جزایر فالکلند', 'United Kingdom': 'بریتانیا', 'United Arab Emirates': 'امارات متحده عربی', 'Ukraine': 'اوکراین', 'Uganda': 'اوگاندا', 'Turkmenistan': 'ترکمنستان',
  'Turkey': 'ترکیه', 'Tunisia': 'تونس', 'Trinidad and Tobago': 'ترینیداد و توباگو', 'Togo': 'توگو', 'Timor-Leste': 'تیمور شرقی', 'Thailand': 'تایلند', 'Tanzania': 'تانزانیا', 'Tajikistan': 'تاجیکستان', 'Taiwan': 'تایوان',
  'Syria': 'سوریه', 'Switzerland': 'سوئیس', 'Sweden': 'سوئد', 'eSwatini': 'اسواتینی', 'Suriname': 'سورینام', 'S. Sudan': 'سودان جنوبی', 'Sudan': 'سودان', 'Sri Lanka': 'سریلانکا', 'Spain': 'اسپانیا', 'South Korea': 'کرهٔ جنوبی',
  'South Africa': 'آفریقای جنوبی', 'Somalia': 'سومالی', 'Solomon Is.': 'جزایر سلیمان', 'Slovakia': 'اسلواکی', 'Slovenia': 'اسلوونی', 'Sierra Leone': 'سیرالئون', 'Serbia': 'صربستان', 'Senegal': 'سنگال', 'Saudi Arabia': 'عربستان سعودی',
  'Samoa': 'ساموآ', 'Rwanda': 'رواندا', 'Russia': 'روسیه', 'Romania': 'رومانی', 'Qatar': 'قطر', 'Portugal': 'پرتغال', 'Poland': 'لهستان', 'Philippines': 'فیلیپین', 'Peru': 'پرو', 'Paraguay': 'پاراگوئه', 'Papua New Guinea': 'پاپوا گینهٔ نو',
  'Panama': 'پاناما', 'Pakistan': 'پاکستان', 'Oman': 'عمان', 'Norway': 'نروژ', 'North Korea': 'کرهٔ شمالی', 'Nigeria': 'نیجریه', 'Niger': 'نیجر', 'Nicaragua': 'نیکاراگوئه', 'New Zealand': 'نیوزیلند', 'Netherlands': 'هلند', 'Nepal': 'نپال',
  'Namibia': 'نامیبیا', 'Mozambique': 'موزامبیک', 'Morocco': 'مراکش', 'W. Sahara': 'صحرای غربی', 'Montenegro': 'مونته‌نگرو', 'Mongolia': 'مغولستان', 'Moldova': 'مولداوی', 'Mexico': 'مکزیک', 'Mauritius': 'موریس', 'Mauritania': 'موریتانی',
  'Mali': 'مالی', 'Malaysia': 'مالزی', 'Malawi': 'مالاوی', 'Madagascar': 'ماداگاسکار', 'North Macedonia': 'مقدونیهٔ شمالی', 'Luxembourg': 'لوکزامبورگ', 'Lithuania': 'لیتوانی', 'Libya': 'لیبی', 'Liberia': 'لیبریا', 'Lesotho': 'لسوتو',
  'Lebanon': 'لبنان', 'Latvia': 'لتونی', 'Laos': 'لائوس', 'Kyrgyzstan': 'قرقیزستان', 'Kuwait': 'کویت', 'Kosovo': 'کوزوو', 'Kenya': 'کنیا', 'Kazakhstan': 'قزاقستان', 'Jordan': 'اردن', 'Japan': 'ژاپن', 'Jamaica': 'جامائیکا', 'Italy': 'ایتالیا',
  'Israel': 'اسرائیل', 'Palestine': 'فلسطین', 'Ireland': 'ایرلند', 'Iraq': 'عراق', 'Iran': 'ایران', 'Indonesia': 'اندونزی', 'India': 'هند', 'Iceland': 'ایسلند', 'Hungary': 'مجارستان', 'Honduras': 'هندوراس', 'Haiti': 'هائیتی', 'Guyana': 'گویان',
  'Guinea-Bissau': 'گینهٔ بیسائو', 'Guinea': 'گینه', 'Guatemala': 'گواتمالا', 'Greece': 'یونان', 'Ghana': 'غنا', 'Germany': 'آلمان', 'Georgia': 'گرجستان', 'Gambia': 'گامبیا', 'Gabon': 'گابن', 'France': 'فرانسه', 'Fr. Polynesia': 'پلی‌نزی فرانسه',
  'New Caledonia': 'کالدونیای جدید', 'Åland': 'آلند', 'Finland': 'فنلاند', 'Fiji': 'فیجی', 'Ethiopia': 'اتیوپی', 'Estonia': 'استونی', 'Eritrea': 'اریتره', 'Eq. Guinea': 'گینهٔ استوایی', 'El Salvador': 'السالوادور', 'Egypt': 'مصر', 'Ecuador': 'اکوادور',
  'Dominican Rep.': 'جمهوری دومینیکن', 'Djibouti': 'جیبوتی', 'Greenland': 'گرینلند', 'Faeroe Is.': 'جزایر فارو', 'Denmark': 'دانمارک', 'Czechia': 'چک', 'Cyprus': 'قبرس', 'Cuba': 'کوبا', 'Croatia': 'کرواسی', "Côte d'Ivoire": 'ساحل عاج',
  'Costa Rica': 'کاستاریکا', 'Dem. Rep. Congo': 'جمهوری دموکراتیک کنگو', 'Congo': 'کنگو', 'Comoros': 'کومور', 'Colombia': 'کلمبیا', 'China': 'چین', 'Chile': 'شیلی', 'Chad': 'چاد', 'Central African Rep.': 'جمهوری آفریقای مرکزی', 'Cabo Verde': 'کیپ‌ورد',
  'Canada': 'کانادا', 'Cameroon': 'کامرون', 'Cambodia': 'کامبوج', 'Myanmar': 'میانمار', 'Burundi': 'بوروندی', 'Burkina Faso': 'بورکینافاسو', 'Bulgaria': 'بلغارستان', 'Brunei': 'برونئی', 'Brazil': 'برزیل', 'Botswana': 'بوتسوانا',
  'Bosnia and Herz.': 'بوسنی و هرزگوین', 'Bolivia': 'بولیوی', 'Bhutan': 'بوتان', 'Benin': 'بنین', 'Belize': 'بلیز', 'Belgium': 'بلژیک', 'Belarus': 'بلاروس', 'Bangladesh': 'بنگلادش', 'Bahamas': 'باهاما', 'Azerbaijan': 'جمهوری آذربایجان',
  'Austria': 'اتریش', 'Australia': 'استرالیا', 'Armenia': 'ارمنستان', 'Argentina': 'آرژانتین', 'Angola': 'آنگولا', 'Algeria': 'الجزایر', 'Albania': 'آلبانی', 'Afghanistan': 'افغانستان'};
export const faCountry = n => CF[n] || n;
