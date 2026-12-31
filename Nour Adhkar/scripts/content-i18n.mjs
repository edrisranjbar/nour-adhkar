// Text for the static pages in the site's supported languages. Persian is the original; Arabic and
// Kurdish (Sorani) follow the wording of the Android app's catalogs. Interface and page copy only:
// religious text (adhkar meanings, articles) is never machine-translated. Adhkar show the Arabic
// text in Arabic and Kurdish, as the app does, and articles appear only in languages they were
// written in (see content-snapshot/posts-ar.json).

export const LANGS = ['fa', 'ar', 'ckb', 'en']

export const LOCALE = { fa: 'fa_IR', ar: 'ar_AR', ckb: 'ckb_IQ', en: 'en_US' }

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
export const num = (lang, n) => lang === 'en' ? String(n) : String(n).replace(/\d/g, d => (lang === 'ar' ? AR_DIGITS : FA_DIGITS)[d])

// Arabic counted nouns: 2 dual, 3-10 plural, 11-99 singular accusative, 100+ singular.
function arCount(n, { one, two, few, many, hundred }) {
  const v = Number(n) % 100 === 0 && Number(n) >= 100 ? 100 : Number(n)
  if (v === 1) return one
  if (v === 2) return two
  if (v >= 3 && v <= 10) return `${num('ar', n)} ${few}`
  if (v >= 11 && v <= 99) return `${num('ar', n)} ${many}`
  return `${num('ar', n)} ${hundred}`
}

// Kurdish solar month names (as in the app), replacing the Persian ones in a Jalali date.
const KU_MONTHS = {
  'فروردین': 'خاکەلێوە', 'اردیبهشت': 'گوڵان', 'خرداد': 'جۆزەردان', 'تیر': 'پووشپەڕ', 'مرداد': 'گەلاوێژ',
  'شهریور': 'خەرمانان', 'مهر': 'ڕەزبەر', 'آبان': 'گەڵاڕێزان', 'آذر': 'سەرماوەز', 'دی': 'بەفرانبار',
  'بهمن': 'ڕێبەندان', 'اسفند': 'ڕەشەمە'
}

export function fmtDate(lang, iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (lang === 'en') return d.toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
  if (lang === 'ar') return d.toLocaleDateString('ar-u-ca-gregory-nu-arab', { year: 'numeric', month: 'long', day: 'numeric' })
  const fa = d.toLocaleDateString('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric' })
  return lang === 'ckb' ? fa.replace(/[آ-ی]+/g, w => KU_MONTHS[w] || w) : fa
}

// Persian-only letters: a dhikr title written in Persian spelling is not shown on Arabic or
// Kurdish pages (its Arabic text is).
export const isPersianSpelling = s => /[پچژگکی]/.test(s || '')

export const T = {
  en: {
    sourceLabel: 'Source:', dhikrLabel: 'Dhikr', contents: 'On this page',
    recordedCount: n => `Recorded count: ${n}`, dailyRepeat: n => `Daily repetitions: ${n}`,
    audioLocation: 'To listen and count along, open this collection in the Android app.',
    audioCta: 'Get the app for audio and a repetition counter',
    otherTime: 'Switch between morning and evening', startReading: 'Getting started (Persian)',
    sourceScope: 'Source links apply to the individual entries where they appear.',
    siteName: 'Nour Adhkar', mainNav: 'Main navigation', crumbsLabel: 'Breadcrumbs', langLabel: 'Language',
    home: 'Home', adhkar: 'Adhkar and duas', blog: 'Articles', app: 'Android app', about: 'About', privacy: 'Privacy',
    bazaar: 'Cafe Bazaar', myket: 'Myket', cta: 'Download Nour Adhkar for Android',
    repeat: n => `Repeat ${n} times`, dhikrCount: n => Number(n) === 1 ? '1 dhikr' : `${n} adhkar`,
    updated: d => `Updated ${d}`, otherCollections: 'Explore other collections', viewText: 'Read in Arabic',
    blogCardSub: 'Reading guides and reflections',
    hubTitle: 'Daily Adhkar and Duas in Arabic | Nour Adhkar',
    hubDesc: 'Browse morning, evening and bedtime adhkar, daily duas, Istikhara and Ramadan supplications in Arabic with repetition counts.',
    hubH1: 'Daily adhkar and duas', hubLead: 'Choose a collection to read the Arabic text. Repetition counts appear beside the relevant entries.',
    hubBlog: 'Visit the <a href="{blog}">reading guide</a> for help getting started.',
    overviewCard: null,
    collectionDesc: name => `Read ${name} in Arabic with Nour Adhkar. Browse each entry online or save the free Android app for offline reading and daily reminders.`,
    appTitle: 'Download Nour Adhkar for Android | Free Offline Dhikr App',
    appDesc: 'Download Nour Adhkar from Cafe Bazaar or Myket. Read the Quran, listen to adhkar, check prayer times offline and count dhikr on Android without ads.',
    appH1: 'Download Nour Adhkar for Android',
    appLead: 'Read your morning and evening adhkar offline. Listen to the recitation, count repetitions and set reminders for the days you choose.',
    appCta: 'Choose an Android store', features: 'What you can do in the app',
    appFeatures: [
      ['Daily adhkar', 'Follow the Arabic text and listen to Mishary Rashid Alafasy.'],
      ['Quran', 'Read Arabic verses with an English translation.'],
      ['Prayer times', 'Calculate times offline for a saved location.'],
      ['Qibla', 'Use your phone’s compass to find the direction of prayer.'],
      ['Dhikr counter', 'Count by touch or voice and save your totals.'],
      ['Checklist', 'Track your daily prayers and other acts of worship.']
    ],
    appPrivacy: 'Use the app without signing in. If you enable sync, progress is stored on the Nour Adhkar server.',
    siteSections: 'Read online', textAndMeaning: 'Arabic text and repetition counts', readingVirtue: 'Explore the reading guide',
    aboutTitle: 'About Nour Adhkar | A Free, Open-Source Android App',
    aboutDesc: 'Meet the project behind Nour Adhkar, explore its open-source code and learn about the Arabic text, Quran translations and offline features.',
    aboutH1: 'About Nour Adhkar', aboutLead: 'Nour Adhkar is a volunteer project for people who want to make daily remembrance part of their routine.',
    aboutSections: [
      ['Development', 'Edris Ranjbar maintains Nour Adhkar. You can review the code and suggest improvements on <a href="{github}">GitHub</a>.'],
      ['Reading online', 'The website presents the original Arabic recitations with English navigation and repetition counts.'],
      ['Quran text', 'The Android reader uses Quran text from Tanzil and an English translation by Rowwad Translation Center via QuranEnc.com.'],
      ['Offline access', 'The core collections and prayer calculations work offline. Audio requires a connection for the first download.']
    ],
    blogTitle: 'A Guide to Reading Daily Adhkar | Nour Adhkar',
    blogDesc: 'Find the morning and evening collections, follow the Arabic recitations and learn how to use the repetition counts and offline audio in Nour Adhkar.',
    blogLead: 'Start with the collection for your time of day. Open the contents list to jump to an entry, then follow the Arabic text and the count shown beside it.',
    blogEmpty: 'For audio, open the same collection in the Android app. Download the recording once to listen offline.',
    published: d => `Published ${d}`, updatedOn: d => `Updated ${d}`, author: n => `By ${n}`,
    moreArticles: 'More articles', adhkarLinksTitle: 'Read online', allAdhkar: 'All collections'
  },
  fa: {
    sourceLabel: 'منبع:', dhikrLabel: 'ذکر', contents: 'فهرست اذکار این صفحه',
    recordedCount: n => `شمارندهٔ ثبت‌شده: ${num('fa', n)}`,
    dailyRepeat: n => `تکرار در روز: ${num('fa', n)} بار`,
    audioLocation: 'در این صفحه متن و ترجمه را می‌خوانید؛ پخش صوتی اذکار در برنامهٔ اندروید اذکار نور در دسترس است.',
    audioCta: 'برای شنیدن صوت و استفاده از شمارنده و یادآور، برنامهٔ رایگان اذکار نور را دریافت کنید.',
    otherTime: 'مجموعهٔ صبح یا شام را عوض کنید', startReading: 'راهنمای شروع و مداومت بر اذکار',
    sourceScope: 'ارجاع‌های بررسی‌شده زیر همان ذکر آمده‌اند. «شمارندهٔ ثبت‌شده» تعداد موجود در فهرست است؛ برای مواردی که ارجاعِ زمان و تعداد ندارند، آن عدد را سنتِ ثابتِ صبح یا شام تلقی نکنید.',
    siteName: 'اذکار نور', mainNav: 'منوی اصلی', crumbsLabel: 'مسیر', langLabel: 'زبان',
    home: 'خانه', adhkar: 'اذکار و ادعیه', blog: 'مقالات', app: 'اپلیکیشن', about: 'دربارهٔ ما', privacy: 'حریم خصوصی',
    bazaar: 'دریافت از کافه‌بازار', myket: 'دریافت از مایکت',
    cta: 'همین اذکار را با پخش صوتی، شمارنده و یادآور در گوشی خود داشته باشید.',
    repeat: n => `تکرار: ${num('fa', n)} بار`, dhikrCount: n => `${num('fa', n)} ذکر`, updated: d => `آخرین به‌روزرسانی: ${d}`,
    otherCollections: 'مجموعه‌های دیگر', viewText: 'مشاهدهٔ متن و ترجمه', blogCardSub: 'فضیلت و شیوهٔ خواندن اذکار',
    hubTitle: 'اذکار و ادعیه اهل سنت با متن و ترجمه فارسی | اذکار نور',
    hubDesc: 'مجموعهٔ اذکار صبحگاهی و شامگاهی، اذکار قبل از خواب، دعای استخاره و اذکار رمضان با متن عربی و ترجمهٔ فارسی؛ نسخهٔ صوتی در اپلیکیشن اذکار نور.',
    hubH1: 'اذکار و ادعیه اهل سنت',
    hubLead: 'متن عربی، ترجمهٔ فارسی و تعداد تکرار اذکار و دعاهای روزانه. هر مجموعه صفحهٔ جداگانه دارد.',
    hubBlog: 'فضیلت ذکر، شیوهٔ خواندن و توضیح دعاهای مهم در <a href="{blog}">بخش مقالات</a> آمده است.',
    overviewCard: ['اذکار صبح و شام اهل سنت', 'مرور سریع و نسخهٔ صوتی'],
    collectionDesc: (name, n) => `متن کامل ${name} اهل سنت به عربی با ترجمهٔ فارسی و تعداد تکرار هر ذکر (${n} ذکر)؛ نسخهٔ صوتی، شمارنده و یادآور رایگان و آفلاین در اپلیکیشن اذکار نور.`,
    appTitle: 'دانلود برنامه اذکار صبح و شام اهل سنت (صوتی) | اذکار نور',
    appDesc: 'اذکار نور؛ اپلیکیشن رایگان اذکار و ادعیه اهل سنت برای اندروید: اذکار صبحگاهی و شامگاهی صوتی، اوقات شرعی، قبله‌نما، ذکرشمار؛ آفلاین و بدون تبلیغ.',
    appH1: 'برنامه اذکار صبح و شام اهل سنت برای اندروید',
    appLead: 'اذکار نور؛ برنامهٔ رایگان اذکار صبح و شام اهل سنت با ترجمهٔ فارسی و پخش صوتی با صدای مشاری راشد العفاسی؛ همراه با ادعیهٔ قرآنی، اوقات شرعی و ذکرشمار، آفلاین و بدون تبلیغ.',
    appCta: 'اذکار نور رایگان است. از فروشگاه دلخواه خود دریافت کنید.',
    features: 'امکانات',
    appFeatures: [
      ['اذکار صبح و شام:', 'متن عربی خوانا، ترجمهٔ فارسی و شمارندهٔ تکرار؛ پخش صوتی با صدای مشاری راشد العفاسی؛ افزودن به علاقه‌مندی‌ها و اشتراک‌گذاری.'],
      ['اوقات شرعی:', 'نماز بعدی و زمان باقی‌مانده، شش وقت روز، محاسبهٔ آفلاین بر اساس موقعیت شما و پخش اذان با انتخاب مؤذن.'],
      ['چک‌لیست روزانه:', 'نمازهای پنج‌گانه و اعمال مستحب، نوار پیشرفت و تقویم استمرار عبادت.'],
      ['ذکرشمار:', 'ذکرهای آماده و دلخواه، شمارش لمسی و صوتی و تاریخچه.'],
      ['قرآن کریم، قبله‌نما و یادآورها', 'و مقالات کوتاه.'],
      ['سه زبان:', 'رابط کامل راست‌به‌چپ به فارسی، عربی و کوردی؛ حالت روشن و تاریک.']
    ],
    appPrivacy: 'پیشرفت و تنظیمات روی گوشی شما می‌ماند، برنامه تبلیغات و ردیاب ندارد و موقعیت فقط با اجازهٔ صریح شما استفاده می‌شود. جزئیات در <a href="/privacy">سیاست حریم خصوصی</a> آمده است.',
    siteSections: 'بخش‌های وب‌سایت', textAndMeaning: 'متن و ترجمه', readingVirtue: 'فضیلت و شیوهٔ خواندن',
    aboutTitle: 'دربارهٔ اذکار نور | سازنده و نحوهٔ تهیهٔ محتوا',
    aboutDesc: 'دربارهٔ اذکار نور، پروژهٔ متن‌باز و رایگان اذکار و ادعیهٔ اهل سنت: سازنده، نحوهٔ تهیه و به‌روزرسانی محتوا و راه گزارش خطا در متن و ترجمه.',
    aboutH1: 'دربارهٔ اذکار نور',
    aboutLead: 'اذکار نور یک پروژهٔ متن‌باز و غیرانتفاعی برای دسترسی آسان به اذکار و ادعیهٔ اهل سنت به زبان فارسی است.',
    aboutSections: [
      ['سازنده', 'طراحی و توسعه: ادریس رنجبر. کد برنامه در <a href="{github}" rel="noopener">GitHub</a> در دسترس است.'],
      ['محتوا چگونه تهیه و به‌روز می‌شود؟', 'فهرست اذکار از پایگاه‌داده دریافت می‌شود. در وب‌سایت، برای متن‌های بازبینی‌شده ارجاع قرآن یا حدیث زیر همان ذکر درج می‌شود و ترجمه‌های ناقص به‌صورت جداگانه اصلاح می‌شوند؛ این اصلاح‌ها به‌معنای به‌روزرسانی خودکار متن برنامه نیست. معنای فارسیِ بازنویسی‌شده از نقل عربی جداست. دربارهٔ شماره‌گذاری و درجهٔ حدیث، توضیح همان ارجاع را ببینید؛ هر عدد ثبت‌شده در شمارنده، به‌تنهایی دلیلِ تعداد مأثور نیست.'],
      ['گزارش خطا و پیشنهاد', 'اگر اشتباهی در متن، ترجمه یا تعداد تکرار دیدید، از بخش «ارسال بازخورد» در برنامه یا از طریق <a href="{github}/issues" rel="noopener">GitHub</a> گزارش دهید تا بررسی و اصلاح شود.'],
      ['حریم خصوصی', 'برنامه تبلیغات و ابزار ردیابی ندارد. جزئیات در <a href="/privacy">سیاست حریم خصوصی</a>.']
    ],
    blogTitle: 'مقالات اذکار نور | فضیلت و شیوهٔ خواندن اذکار و دعاها',
    blogDesc: 'مقالات کوتاه دربارهٔ فضیلت ذکر، شیوهٔ خواندن اذکار صبح و شام و توضیح دعاهای مهم اهل سنت، همراه با متن عربی، ترجمهٔ فارسی و منبع حدیث، از اذکار نور.',
    blogLead: 'نوشته‌های کوتاه دربارهٔ ذکر، دعا و شیوهٔ خواندن آن‌ها.',
    blogEmpty: 'به‌زودی مقاله‌ها در این بخش منتشر می‌شود.',
    blogOnlyFa: null,
    published: d => `منتشر شده: ${d}`, updatedOn: d => `به‌روزرسانی: ${d}`, author: n => `نویسنده: ${n}`,
    moreArticles: 'مقالات دیگر', adhkarLinksTitle: 'اذکار', allAdhkar: 'همهٔ اذکار و ادعیه'
  },

  ar: {
    sourceLabel: 'المصدر:', dhikrLabel: 'الذكر', contents: 'فهرس أذكار هذه الصفحة',
    recordedCount: n => `العدّاد المسجّل: ${num('ar', n)}`,
    dailyRepeat: n => `في اليوم: ${num('ar', n)}`,
    audioLocation: 'تقرأ هنا النص؛ والاستماع إلى الأذكار متاح في تطبيق أذكار نور لأندرويد.',
    audioCta: 'حمّل التطبيق المجاني للاستماع واستخدام العدّاد والتذكير.',
    otherTime: 'انتقل بين أذكار الصباح والمساء', startReading: 'دليل البدء والمداومة (بالفارسية)',
    sourceScope: 'المراجع التي روجعت مذكورة تحت الذكر. «العدّاد المسجّل» عدد في الفهرس، ولا يُنسب إلى السنة في وقت محدد دون مرجع يثبت وقته وعدده.',
    siteName: 'أذكار نور', mainNav: 'القائمة الرئيسية', crumbsLabel: 'المسار', langLabel: 'اللغة',
    home: 'الرئيسية', adhkar: 'الأذكار والأدعية', blog: 'المقالات', app: 'التطبيق', about: 'من نحن', privacy: 'الخصوصية',
    bazaar: 'حمّل من كافه بازار', myket: 'حمّل من مايكت',
    cta: 'احمل هذه الأذكار في هاتفك مع التشغيل الصوتي والعدّاد والتذكير.',
    repeat: n => `التكرار: ${arCount(n, { one: 'مرة واحدة', two: 'مرتان', few: 'مرات', many: 'مرةً', hundred: 'مرة' })}`,
    dhikrCount: n => arCount(n, { one: 'ذكر واحد', two: 'ذكران', few: 'أذكار', many: 'ذكرًا', hundred: 'ذكر' }), updated: d => `آخر تحديث: ${d}`,
    otherCollections: 'مجموعات أخرى', viewText: 'عرض النص', blogCardSub: 'فضل الأذكار وطريقة قراءتها',
    hubTitle: 'الأذكار والأدعية من السنة بالنص العربي | أذكار نور',
    hubDesc: 'أذكار الصباح والمساء وأذكار النوم ودعاء الاستخارة وأذكار رمضان بنصها العربي وعدد تكرار كل ذكر؛ مع النسخة الصوتية في تطبيق أذكار نور.',
    hubH1: 'الأذكار والأدعية من السنة',
    hubLead: 'النص العربي للأذكار والأدعية اليومية مع عدد تكرار كل ذكر. لكل مجموعة صفحة مستقلة.',
    hubBlog: 'فضل الذكر وطريقة قراءة الأذكار وشرح الأدعية المهمة في <a href="{blog}">قسم المقالات</a>.',
    overviewCard: null,
    collectionDesc: (name, n) => `النص الكامل لـ${name} بالعربية مع عدد تكرار كل ذكر (${n} ذكر)؛ مع التشغيل الصوتي والعدّاد والتذكير مجانًا ودون اتصال في تطبيق أذكار نور.`,
    appTitle: 'تطبيق أذكار نور لأندرويد؛ الأذكار والأدعية من السنة',
    appDesc: 'أذكار نور: تطبيق مجاني للأذكار والأدعية لأندرويد: أذكار الصباح والمساء صوتيًا، ومواقيت الصلاة، واتجاه القبلة، وعدّاد الذكر؛ دون اتصال وبلا إعلانات.',
    appH1: 'أذكار نور؛ التطبيق الشامل لأذكار وأدعية أهل السنة',
    appLead: 'أذكار الصباح والمساء، والأدعية القرآنية والنبوية، ومواقيت الصلاة، وعدّاد الذكر؛ دون اتصال وبلا إعلانات، لأندرويد.',
    appCta: 'أذكار نور مجاني. حمّله من المتجر الذي تفضّله.',
    features: 'المزايا',
    appFeatures: [
      ['أذكار الصباح والمساء:', 'نص عربي واضح وعدّاد للتكرار؛ تشغيل صوتي بصوت مشاري راشد العفاسي؛ الإضافة إلى المفضلة والمشاركة.'],
      ['مواقيت الصلاة:', 'الصلاة القادمة والوقت المتبقي لها، ومواقيت اليوم الستة، وحساب دون اتصال بحسب موقعك، ورفع الأذان مع اختيار المؤذن.'],
      ['المهام اليومية:', 'الصلوات الخمس والأعمال المستحبة، وشريط التقدم، وتقويم المداومة.'],
      ['عدّاد الذكر:', 'أذكار جاهزة وذكر مخصص، والعدّ باللمس أو بالصوت، والسجل.'],
      ['القرآن الكريم واتجاه القبلة والتذكيرات', 'ومقالات قصيرة.'],
      ['ثلاث لغات:', 'واجهة كاملة من اليمين إلى اليسار بالفارسية والعربية والكردية؛ الوضع الفاتح والداكن.']
    ],
    appPrivacy: 'يبقى تقدمك وإعداداتك على هاتفك، والتطبيق بلا إعلانات ولا متتبعات، ولا يُستخدم الموقع إلا بموافقتك الصريحة. التفاصيل في <a href="/privacy">سياسة الخصوصية</a> (بالفارسية).',
    siteSections: 'أقسام الموقع', textAndMeaning: 'النص العربي', readingVirtue: 'الفضل وطريقة القراءة',
    aboutTitle: 'عن أذكار نور | المطوّر وطريقة إعداد المحتوى',
    aboutDesc: 'عن أذكار نور، المشروع المجاني مفتوح المصدر للأذكار والأدعية من السنة: المطوّر، وطريقة إعداد المحتوى وتحديثه، وكيفية الإبلاغ عن خطأ في النص.',
    aboutH1: 'عن أذكار نور',
    aboutLead: 'أذكار نور مشروع مفتوح المصدر وغير ربحي لتيسير الوصول إلى أذكار وأدعية أهل السنة.',
    aboutSections: [
      ['المطوّر', 'التصميم والتطوير: إدريس رنجبر. شيفرة التطبيق متاحة على <a href="{github}" rel="noopener">GitHub</a>.'],
      ['كيف يُعدّ المحتوى ويُحدَّث؟', 'تأتي قائمة الأذكار من قاعدة البيانات. يضيف الموقع مراجع القرآن والحديث للنصوص التي روجعت، وقد تُصحح الترجمة الفارسية فيه بصورة مستقلة عن التطبيق. يُفصل النص العربي عن الشرح؛ والعدد المسجّل في العدّاد وحده ليس دليلًا على عدد مأثور في وقت محدد.'],
      ['الإبلاغ عن خطأ واقتراحات', 'إن رأيت خطأً في النص أو عدد التكرار فأبلغنا من قسم «إرسال الملاحظات» في التطبيق أو عبر <a href="{github}/issues" rel="noopener">GitHub</a> لنراجعه ونصححه.'],
      ['الخصوصية', 'التطبيق بلا إعلانات ولا أدوات تتبع. التفاصيل في <a href="/privacy">سياسة الخصوصية</a> (بالفارسية).']
    ],
    blogTitle: 'مقالات أذكار نور | فضل الأذكار والأدعية',
    blogDesc: 'مقالات قصيرة عن فضل ذكر الله وطريقة قراءة أذكار الصباح والمساء وشرح الأدعية المهمة، مع ذكر مصادر الأحاديث، من أذكار نور.',
    blogLead: 'مقالات قصيرة عن الذكر والدعاء وطريقة قراءتهما.',
    blogEmpty: 'ستُنشر المقالات في هذا القسم قريبًا.',
    blogOnlyFa: null,
    published: d => `نُشر: ${d}`, updatedOn: d => `آخر تحديث: ${d}`, author: n => `الكاتب: ${n}`,
    moreArticles: 'مقالات أخرى', adhkarLinksTitle: 'الأذكار', allAdhkar: 'كل الأذكار والأدعية'
  },

  ckb: {
    sourceLabel: 'سەرچاوە:', dhikrLabel: 'زیکر', contents: 'پێڕستی ئەزکاری ئەم لاپەڕەیە',
    recordedCount: n => `ژمێرەری تۆمارکراو: ${num('ckb', n)}`,
    dailyRepeat: n => `لە ڕۆژێکدا: ${num('ckb', n)}`,
    audioLocation: 'لێرە دەقەکە دەخوێنیتەوە؛ گوێگرتن لە ئەزکار لە بەرنامەی ئەزکاری نوور بۆ ئەندرۆید بەردەستە.',
    audioCta: 'بەرنامەی بەخۆڕایی دابەزێنە بۆ گوێگرتن و بەکارهێنانی ژمێرەر و بیرخەرەوە.',
    otherTime: 'ئەزکاری بەیانی یان ئێوارە هەڵبژێرە', startReading: 'ڕێنمایی دەستپێکردن (بە فارسی)',
    sourceScope: 'سەرچاوە پێداچووەکان لە ژێر زیکرەکەدان. «ژمێرەری تۆمارکراو» ژمارەی ناو پێڕستە؛ بەبێ سەرچاوەی کات و ژمارە، بە سوننەتێکی دیاریکراوی بەیانی یان ئێوارە دانانرێت.',
    siteName: 'ئەزکاری نوور', mainNav: 'مێنووی سەرەکی', crumbsLabel: 'ڕێڕەو', langLabel: 'زمان',
    home: 'سەرەکی', adhkar: 'زیکر و دوعاکان', blog: 'وتارەکان', app: 'بەرنامە', about: 'دەربارەی ئێمە', privacy: 'نهێنیپارێزی',
    bazaar: 'دابەزاندن لە کافە بازار', myket: 'دابەزاندن لە مایکت',
    cta: 'ئەم ئەزکارانە لەگەڵ پەخشی دەنگی، ژمێرەر و بیرخەرەوە لە مۆبایلەکەت هەبێت.',
    repeat: n => `دووبارەکردنەوە: ${num('ckb', n)} جار`, dhikrCount: n => `${num('ckb', n)} زیکر`, updated: d => `دوایین نوێکردنەوە: ${d}`,
    otherCollections: 'کۆمەڵەکانی تر', viewText: 'بینینی دەق', blogCardSub: 'فەزڵ و شێوازی خوێندنی ئەزکار',
    hubTitle: 'زیکر و دوعاکانی سوننەت بە دەقی عەرەبی | ئەزکاری نوور',
    hubDesc: 'ئەزکاری بەیانی و ئێوارە، ئەزکاری خەوتن، دوعای ئیستیخارە و ئەزکاری ڕەمەزان بە دەقی عەرەبی و ژمارەی دووبارەکردنەوەی هەر زیکرێک؛ لەگەڵ وەشانی دەنگی لە بەرنامەی ئەزکاری نوور.',
    hubH1: 'زیکر و دوعاکانی سوننەت',
    hubLead: 'دەقی عەرەبیی زیکر و دوعا ڕۆژانەکان لەگەڵ ژمارەی دووبارەکردنەوە. هەر کۆمەڵەیەک لاپەڕەیەکی جیای هەیە.',
    hubBlog: 'فەزڵی زیکر و شێوازی خوێندن لە <a href="{blog}">بەشی وتارەکان</a> هاتووە (بە فارسی).',
    overviewCard: null,
    collectionDesc: (name, n) => `دەقی تەواوی ${name} بە عەرەبی لەگەڵ ژمارەی دووبارەکردنەوەی هەر زیکرێک (${n} زیکر)؛ پەخشی دەنگی، ژمێرەر و بیرخەرەوە بەخۆڕایی و بێ ئینتەرنێت لە بەرنامەی ئەزکاری نوور.`,
    appTitle: 'بەرنامەی ئەزکاری نوور بۆ ئەندرۆید؛ زیکر و دوعاکانی سوننەت',
    appDesc: 'ئەزکاری نوور: بەرنامەی خۆڕایی زیکر و دوعا بۆ ئەندرۆید: ئەزکاری بەیانی و ئێوارە بە دەنگ، کاتەکانی نوێژ، قیبلەنما و تەسبیحژمێر؛ بێ ئینتەرنێت و بێ ڕیکلام.',
    appH1: 'ئەزکاری نوور؛ بەرنامەی گشتگیری ئەزکار و دوعاکانی ئەهلی سوننە',
    appLead: 'ئەزکاری بەیانی و ئێوارە، دوعا قورئانییەکان و دوعاکانی سوننەت، کاتەکانی نوێژ و تەسبیحژمێر؛ بێ ئینتەرنێت و بێ ڕیکلام، بۆ ئەندرۆید.',
    appCta: 'ئەزکاری نوور خۆڕاییە. لە مارکێتی دڵخوازی خۆت دایبەزێنە.',
    features: 'تایبەتمەندییەکان',
    appFeatures: [
      ['ئەزکاری بەیانی و ئێوارە:', 'دەقی عەرەبیی ڕوون و ژمێرەری دووبارەبوونەوە؛ پەخشی دەنگی بە دەنگی مشاری ڕاشد العفاسی؛ زیادکردن بۆ دڵخوازەکان و هاوبەشکردن.'],
      ['کاتەکانی نوێژ:', 'نوێژی داهاتوو و کاتی ماوە، شەش کاتەکەی ڕۆژ، ژمێردنی بێ ئینتەرنێت بەپێی شوێنی تۆ و لێدانی بانگ بە هەڵبژاردنی بانگبێژ.'],
      ['لیستی ڕۆژانە:', 'پێنج نوێژەکە و کردارە سوننەتەکان، هێڵی پێشکەوتن و ڕۆژژمێری بەردەوامی.'],
      ['تەسبیحژمێر:', 'زیکری ئامادەکراو و دڵخواز، ژماردن بە دەست و بە دەنگ و مێژوو.'],
      ['قورئانی پیرۆز، قیبلەنما و بیرخەرەوەکان', 'و وتاری کورت.'],
      ['سێ زمان:', 'ڕووکاری تەواو لە ڕاستەوە بۆ چەپ بە فارسی، عەرەبی و کوردی؛ دۆخی ڕووناک و تاریک.']
    ],
    appPrivacy: 'پێشکەوتن و ڕێکخستنەکانت لەسەر مۆبایلەکەت دەمێننەوە، بەرنامەکە ڕیکلام و بەدواداچوونی نییە و شوێن تەنیا بە ڕەزامەندیی ڕوونی تۆ بەکاردێت. وردەکاری لە <a href="/privacy">سیاسەتی نهێنیپارێزی</a> هاتووە (بە فارسی).',
    siteSections: 'بەشەکانی ماڵپەڕ', textAndMeaning: 'دەقی عەرەبی', readingVirtue: 'فەزڵ و شێوازی خوێندن',
    aboutTitle: 'دەربارەی ئەزکاری نوور | گەشەپێدەر و ئامادەکردنی ناوەڕۆک',
    aboutDesc: 'دەربارەی ئەزکاری نوور، پڕۆژەی خۆڕایی و سەرچاوە کراوەی زیکر و دوعاکانی سوننەت: گەشەپێدەر، ئامادەکردن و نوێکردنەوەی ناوەڕۆک و ڕێگای ڕاپۆرتکردنی هەڵە.',
    aboutH1: 'دەربارەی ئەزکاری نوور',
    aboutLead: 'ئەزکاری نوور پڕۆژەیەکی سەرچاوە کراوە و ناقازانجخوازە بۆ دەستگەیشتنی ئاسان بە ئەزکار و دوعاکانی ئەهلی سوننە.',
    aboutSections: [
      ['گەشەپێدەر', 'دیزاین و گەشەپێدان: ئیدریس ڕەنجبەر. کۆدی بەرنامەکە لە <a href="{github}" rel="noopener">GitHub</a> بەردەستە.'],
      ['ناوەڕۆک چۆن ئامادە و نوێ دەکرێتەوە؟', 'پێڕستی ئەزکار لە بنکەدراوە وەردەگیرێت. ماڵپەڕ بۆ دەقە پێداچووەکان سەرچاوەی قورئان و حەدیس زیاد دەکات و وەرگێڕانی فارسی بە جیا لە بەرنامەکە چاک دەکرێتەوە. دەقی عەرەبی لە ڕوونکردنەوە جیا دەکرێتەوە؛ ژمارەی ژمێرەر بە تەنیا بەڵگەی ژمارەیەکی سوننەت لە کاتێکی دیاریکراودا نییە.'],
      ['ڕاپۆرتی هەڵە و پێشنیاز', 'ئەگەر هەڵەیەکت لە دەق یان ژمارەی دووبارەکردنەوە بینی، لە بەشی «ناردنی ڕا» لە بەرنامەکە یان لە <a href="{github}/issues" rel="noopener">GitHub</a> ڕاپۆرتی بکە تا پێداچوونەوەی بۆ بکرێت و چاک بکرێت.'],
      ['نهێنیپارێزی', 'بەرنامەکە ڕیکلام و ئامرازی بەدواداچوونی نییە. وردەکاری لە <a href="/privacy">سیاسەتی نهێنیپارێزی</a> (بە فارسی).']
    ],
    blogTitle: 'وتارەکانی ئەزکاری نوور | فەزڵی زیکر و دوعا',
    blogDesc: 'وتاری کورت دەربارەی فەزڵی زیکری خوا، شێوازی خوێندنی ئەزکاری بەیانی و ئێوارە و ڕوونکردنەوەی دوعا گرنگەکان، لە ئەزکاری نوور.',
    blogLead: 'وتارەکان لەم بەشەدا بە زمانی کوردیی سۆرانی پیشان دەدرێن.',
    blogEmpty: 'وتارەکان بەم زووانە لەم بەشەدا بڵاو دەکرێنەوە.',
    blogOnlyFa: null,
    published: d => `بڵاوکراوەتەوە: ${d}`, updatedOn: d => `نوێکراوەتەوە: ${d}`, author: n => `نووسەر: ${n}`,
    moreArticles: 'وتارەکانی تر', adhkarLinksTitle: 'ئەزکار', allAdhkar: 'هەموو زیکر و دوعاکان'
  }
}

// Per-language names for the adhkar collections (Persian page copy stays in the generator).
export const COLLECTION_TEXT = {
  morning: {
    en: { name: 'Morning adhkar', h1: 'Morning adhkar in Arabic', intro: 'Begin your day with the morning remembrances from the Sunnah. Follow each Arabic passage and its repetition count.' },
    ar: { name: 'أذكار الصباح', h1: 'أذكار الصباح بالنص العربي وعدد التكرار', intro: 'أذكار الصباح من السنة بالنص العربي مع عدد تكرار كل ذكر. وهي متاحة أيضًا في تطبيق أذكار نور مع التشغيل الصوتي والعدّاد والتذكير.' },
    ckb: { name: 'ئەزکاری بەیانی', h1: 'ئەزکاری بەیانی بە دەقی عەرەبی و ژمارەی دووبارەکردنەوە', intro: 'ئەزکاری بەیانیی سوننەت بە دەقی عەرەبی لەگەڵ ژمارەی دووبارەکردنەوەی هەر زیکرێک. لە بەرنامەی ئەزکاری نووریشدا لەگەڵ پەخشی دەنگی، ژمێرەر و بیرخەرەوە هەیە.' }
  },
  night: {
    en: { name: 'Evening adhkar', h1: 'Evening adhkar in Arabic', intro: 'Read the evening remembrances from the Sunnah. Use the contents list to return to a particular dhikr.' },
    ar: { name: 'أذكار المساء', h1: 'أذكار المساء بالنص العربي وعدد التكرار', intro: 'أذكار المساء من السنة بالنص العربي مع عدد تكرار كل ذكر. وهي متاحة أيضًا في تطبيق أذكار نور مع التشغيل الصوتي والعدّاد والتذكير.' },
    ckb: { name: 'ئەزکاری ئێوارە', h1: 'ئەزکاری ئێوارە بە دەقی عەرەبی و ژمارەی دووبارەکردنەوە', intro: 'ئەزکاری ئێوارەی سوننەت بە دەقی عەرەبی لەگەڵ ژمارەی دووبارەکردنەوەی هەر زیکرێک. لە بەرنامەی ئەزکاری نووریشدا لەگەڵ پەخشی دەنگی، ژمێرەر و بیرخەرەوە هەیە.' }
  },
  'athkar-khoab': {
    en: { name: 'Bedtime adhkar', h1: 'Bedtime adhkar in Arabic', intro: 'Read these supplications before sleep. The Arabic text is set right to left for recitation.' },
    ar: { name: 'أذكار النوم', h1: 'أذكار وأدعية النوم بالنص العربي', intro: 'أذكار وأدعية ما قبل النوم بالنص العربي مع عدد التكرار. وهي متاحة أيضًا في تطبيق أذكار نور.' },
    ckb: { name: 'ئەزکاری خەوتن', h1: 'ئەزکار و دوعاکانی پێش خەوتن بە دەقی عەرەبی', intro: 'ئەزکار و دوعاکانی پێش خەوتن بە دەقی عەرەبی لەگەڵ ژمارەی دووبارەکردنەوە. لە بەرنامەی ئەزکاری نووریشدا هەیە.' }
  },
  istikhara: {
    en: { name: 'Dua for Istikhara', h1: 'Dua for Istikhara in Arabic', intro: 'Read the Arabic supplication for seeking guidance from Allah when making a decision.' },
    ar: { name: 'دعاء الاستخارة', h1: 'دعاء الاستخارة بالنص العربي', intro: 'نص دعاء الاستخارة بالعربية. وهو متاح أيضًا في تطبيق أذكار نور.' },
    ckb: { name: 'دوعای ئیستیخارە', h1: 'دوعای ئیستیخارە بە دەقی عەرەبی', intro: 'دەقی دوعای ئیستیخارە بە عەرەبی. لە بەرنامەی ئەزکاری نووریشدا هەیە.' }
  },
  'athkar-rmdan': {
    en: { name: 'Ramadan adhkar and duas', h1: 'Ramadan adhkar and duas in Arabic', intro: 'Find Arabic supplications for Ramadan together in one collection.' },
    ar: { name: 'أذكار رمضان', h1: 'أذكار وأدعية شهر رمضان بالنص العربي', intro: 'أذكار وأدعية رمضان بالنص العربي. وهي متاحة أيضًا في تطبيق أذكار نور.' },
    ckb: { name: 'ئەزکاری مانگی ڕەمەزان', h1: 'ئەزکار و دوعاکانی مانگی ڕەمەزان بە دەقی عەرەبی', intro: 'ئەزکار و دوعاکانی ڕەمەزان بە دەقی عەرەبی. لە بەرنامەی ئەزکاری نووریشدا هەیە.' }
  },
  daily: {
    en: { name: 'Daily adhkar', h1: 'Daily adhkar in Arabic', intro: 'Browse short remembrances to recite throughout the day. Use the counter in the app to keep your place.' },
    ar: { name: 'الأذكار اليومية', h1: 'الأذكار اليومية بالنص العربي وعدد التكرار', intro: 'الأذكار اليومية بالنص العربي مع عدد التكرار. وهي متاحة أيضًا في تطبيق أذكار نور.' },
    ckb: { name: 'ئەزکاری ڕۆژانە', h1: 'ئەزکاری ڕۆژانە بە دەقی عەرەبی و ژمارەی دووبارەکردنەوە', intro: 'ئەزکاری ڕۆژانە بە دەقی عەرەبی لەگەڵ ژمارەی دووبارەکردنەوە. لە بەرنامەی ئەزکاری نووریشدا هەیە.' }
  }
}
