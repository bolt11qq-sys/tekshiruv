/* Ziyrak: reja mazmuni (1-16 hafta) va so'z banklari */
window.Z = window.Z || {};

Z.TOPICS = [
  { t: 'Fan', d: "Fizika, kimyo, biologiya yoki koinot haqida bitta maqola." },
  { t: 'Tarix', d: "Bitta voqea, shaxs yoki davr haqida o'qing." },
  { t: 'Geografiya', d: "Bitta mamlakat, daryo, tog' yoki shahar haqida." },
  { t: 'Psixologiya', d: "Odamlar qanday o'ylashi va qaror qilishi haqida." },
  { t: "San'at va adabiyot", d: "Bitta asar, rassom yoki yozuvchi haqida." },
  { t: 'Texnika', d: "Bitta ixtiro yoki qurilma qanday ishlashi haqida." },
  { t: 'Takrorlash', d: "Hafta davomida o'qiganlaringizdan 3 ta faktni o'z so'zingiz bilan yozing." }
];

/* drills: kunlik mashq qaysi o'yin bilan o'tadi. dow 0 = dushanba */
Z.WEEKS = [
  null,
  { n: 1, title: 'Diqqat', stage: 1, col: '#3DE8C3',
    daily: "10 daqiqa nafas sanash: har nafasda tugmani bosasiz, 9-nafasda boshqa tugmani. Ilova adashishni o'zi sanaydi. So'ng 5 daqiqa bitta buyumni ichingizda batafsil tasvirlang.",
    test: "15 daqiqa nafas sanash. To'g'ri aylanalar va xatolar ilova tomonidan sanaladi.", sign: "To'g'ri aylanalar ulushi 1-kundagidan yuqori, xatolar kam.",
    drill: () => 'breathDescribe', testDrill: 'breath15', short: 'Nafas sanash va buyumni tasvirlash' },
  { n: 2, title: 'Kuzatish: narsalar', stage: 1, col: '#6CC7FF',
    daily: "Bitta buyum yoki joyga 2 daqiqa qarang (xohlasangiz, oldin suratga oling). Keyin qaramasdan 15 ta detal yozing va har birini to'g'ri yoki noto'g'ri deb belgilang.",
    test: "Notanish rasmni 30 soniya ko'rasiz, keyin u haqida 10 ta savolga javob berasiz.", sign: "15 detaldan ko'prog'i to'g'ri, rang va son kabi aniq detallar ko'payadi.",
    drill: () => 'look', alt: 'scene', testDrill: 'sceneTest', short: "2 daqiqa qarab, 15 detal yozish" },
  { n: 3, title: "Xotira: bog'lash", stage: 1, col: '#B9A2FF',
    daily: "So'zlarni bitta g'alati, kulgili hikoyaga bog'lab yodlang (15 tadan boshlanadi, natijaga qarab o'zgaradi). 1 soatdan, keyin 1, 3 va 7 kundan keyin eslaysiz.",
    test: "20 ta so'z, 3 daqiqa yodlash. Darhol va ertasi kuni ham tekshiriladi.", sign: "Ertasi kuni ham 15 tadan ko'pini eslaysiz.",
    drill: () => 'link15', testDrill: 'words20', short: "15 so'zni hikoyaga bog'lash" },
  { n: 4, title: 'Xotira saroyi', stage: 1, col: '#B9A2FF',
    daily: "Uyingizdagi yo'lda aniq joylar tanlang. Har kuni shu joylarga yangi narsalarni tasavvurda qo'yib, yo'l bo'ylab \"yurib\" eslang. Ilova 10 joydan boshlaydi va natijangizga qarab 20 tagacha oshiradi.",
    test: "20 ta xarid ro'yxatini saroyga joylaysiz: darhol va 24 soatdan keyin yozasiz.", sign: "Tartibni ham, teskari tartibni ham ayta olasiz.",
    drill: d => d >= 4 ? 'palace20' : d >= 2 ? 'palace15' : 'palace10', testDrill: 'palaceTest', short: 'Uydagi 10-20 joyga narsa joylash' },
  { n: 5, title: 'Kuzatish: odamlar', stage: 1, col: '#6CC7FF',
    daily: "Intervyu yoki kino sahnasini ovozsiz 2 daqiqa ko'ring. Kiyim, qo'llar, poyabzal, o'tirish holati va atrofdan 10 ta detal yozing. Faqat ko'rganingizni yozing, taxmin qilmang.",
    test: "\"Nima o'zgardi?\" o'yini: rasmda 3 ta narsa o'zgaradi, siz 1 daqiqada topasiz.", sign: "3 ta o'zgarishning hammasini 1 daqiqada topasiz.",
    drill: () => 'people', alt: 'person', testDrill: 'changed', short: "Ovozsiz sahnadan 10 detal" },
  { n: 6, title: 'Chuqur diqqat', stage: 1, col: '#3DE8C3',
    daily: "Bildirishnomalarni o'chiring va 20 daqiqa bitta qiyin ish ustida ishlang: qiyin Sudoku yoki og'ir matn. Har chalg'iganingizda tugmani bosib, ishga qayting.",
    test: "25 daqiqa uzluksiz ish. Chalg'ishlar va \"xayolingiz ishdamidi?\" tekshiruvlari yoziladi.", sign: "Chalg'ishlar kamayadi, 25 daqiqa qiyin tuyulmaydi.",
    drill: () => 'deep20', testDrill: 'deep25', short: '20 daqiqa bitta qiyin ish' },
  { n: 7, title: 'Raqamlar va yuzlar', stage: 1, col: '#FFC447',
    daily: "Har raqamga shakl bering (1 qalam, 2 oqqush, 8 qor odam). Shu shakllar bilan uzun sonni yodlang (20 xonadan boshlanadi), keyin notanish odamlarning ismi va yuzini eslab qoling.",
    test: "30 xonali son, 5 daqiqa yodlash.", sign: "30 xonaning 25 tasidan ko'pi to'g'ri.",
    drill: () => 'digitsFaces', testDrill: 'digits30', short: "20 xonali son va 5 ta ism" },
  { n: 8, title: '1-bosqich yakuni', stage: 1, col: '#FF6F8E',
    daily: "Almashtirib boring: bir kun kuzatish, bir kun xotira saroyi, bir kun chuqur diqqat.",
    test: "Boshlang'ich o'lchovni qaytadan qilasiz va rejaning boshidagi natija bilan solishtirasiz.", sign: "So'z, xona va diqqat o'lchovlarida aniq yaxshilanish.",
    drill: d => ['scene', 'palace20', 'deep20'][d % 3], testDrill: 'base8', short: "Almashtirib mashq, qayta o'lchov" },
  /* 2-bosqich: bir kun yangi ko'nikma, bir kun 1-bosqichdan o'rganilgani */
  { n: 9, title: 'Tezkor hisob', stage: 2, col: '#FFC447', img: 'i-hisob',
    daily: "Bir kun og'zaki hisob, bir kun raqam xotirasi. Misolni bo'laklarga ajratib, qog'ozsiz yeching.",
    test: "10 ta ko'paytirish, qog'ozsiz. Aniqlik va vaqt yoziladi.", sign: "10 tadan 9 tasi to'g'ri va vaqt qisqaradi.",
    drill: d => d % 2 ? 'digits20' : 'math10', testDrill: 'math10', short: "Og'zaki hisob va raqam xotirasi" },
  { n: 10, title: 'Mantiq', stage: 2, col: '#6CC7FF', img: 'i-sudoku',
    daily: "Bir kun Sudoku, bir kun chuqur diqqat. Taxmin qilmang: har sonni sababi bilan qo'ying.",
    test: "Bitta o'rtacha Sudoku. Vaqt yoziladi.", sign: "Sudoku taxminsiz va tezroq yechiladi.",
    drill: d => d % 2 ? 'deep20' : 'sudoku', testDrill: 'sudoku', short: 'Sudoku va chuqur diqqat' },
  { n: 11, title: 'Ketma-ketlik', stage: 2, col: '#B9A2FF', img: 'i-taymer',
    daily: "Bir kun narsalar tartibi, bir kun so'z zanjiri. Har narsani oldingisiga harakat bilan bog'lang.",
    test: "Birin-ketin chiqqan narsalar tartibini tiklaysiz.", sign: "Tartib xatosiz tiklanadi.",
    drill: d => d % 2 ? 'link15' : 'order', testDrill: 'order', short: "Tartib va so'z zanjiri" },
  { n: 12, title: 'Xonani eslash', stage: 2, col: '#6CC7FF', img: 'i-kuzatish',
    daily: "Bir kun xona kuzatuvi, bir kun \"Nima o'zgardi?\" o'yini. Joyni zonalarga bo'lib qarang.",
    test: "24 narsali xona, 1 daqiqa qarash, keyin tanib olish.", sign: "Narsalarning ko'pi taniladi, xato tanlash kam.",
    drill: d => d % 2 ? 'changed' : 'roomScene', testDrill: 'roomBase', short: "Xona va undagi o'zgarishlar" },
  { n: 13, title: 'Yangi tanishlar', stage: 2, col: '#3DE8C3', img: 'i-yuz',
    daily: "Bir kun yuz va ismlar, bir kun odam rasmi. Ismni yuzdagi bitta belgiga bog'lang.",
    test: "5 kishining ismi va yuzini eslab qolasiz.", sign: "5 kishidan kamida 4 tasining ismi esda qoladi.",
    drill: d => d % 2 ? 'person' : 'faces5', testDrill: 'faces5', short: 'Yuz, ism va kiyim' },
  { n: 14, title: 'Katta hajm', stage: 2, col: '#B9A2FF', img: 'i-saroy',
    daily: "Bir kun xotira saroyi, bir kun raqamlar. Ikkita saroydan navbat bilan foydalaning.",
    test: "30 xonali son, 5 daqiqa yodlash.", sign: "7-haftadagi natijadan yuqori.",
    drill: d => d % 2 ? 'digits20' : 'palace20', testDrill: 'digits30', short: 'Saroy va uzun sonlar' },
  { n: 15, title: 'Bosim ostida', stage: 2, col: '#FF6F8E', img: 'i-nafas',
    daily: "Bir kun vaqt bosimida misollar, bir kun chuqur diqqat. Bosimdan oldin quti nafas oling.",
    test: "Bir xil misollar xotirjam va bosimda. Farq o'lchanadi.", sign: "Bosimda aniqlik xotirjamdagidan deyarli tushmaydi.",
    drill: d => d % 2 ? 'deep20' : 'xPressure', testDrill: 'xPressure', short: 'Vaqt bosimi va xotirjamlik' },
  { n: 16, title: '2-bosqich yakuni', stage: 2, col: '#FF6F8E', img: 'x-bosqich',
    daily: "Ilova oxirgi 4 haftadagi eng sust 3 ko'nikmangizni navbat bilan beradi.",
    test: "5 qismli o'lchovni yana qilasiz va boshlang'ich natija bilan solishtirasiz.", sign: "O'lchov 8-haftadagidan past emas.",
    drill: d => Z.personal(d), testDrill: 'base16', short: "Sust ko'nikmalar, qayta o'lchov" }
];

Z.DRILLS = {
  breathDescribe: { t: 'Nafas sanash', s: '10 + 5 daqiqa', ic: 'wind' },
  breath3: { t: 'Nafas sanash', s: '3 daqiqa', ic: 'wind' },
  breath10: { t: 'Nafas sanash', s: '10 daqiqa', ic: 'wind' },
  breath15: { t: 'Nafas sanash', s: '15 daqiqa', ic: 'wind' },
  look: { t: 'Joyni kuzatish', s: 'qarash va detal yozish', ic: 'eye' },
  scene: { t: 'Rasm kuzatuvi', s: '45 soniya, 8 savol', ic: 'image' },
  sceneTest: { t: 'Rasm kuzatuvi', s: '30 soniya, 10 savol', ic: 'image' },
  link15: { t: "So'z zanjiri", s: "15 so'z, 1 soatdan keyin", ic: 'link' },
  words20: { t: "So'z xotirasi", s: "20 so'z, 3 daqiqa", ic: 'link' },
  palace10: { t: 'Xotira saroyi', s: '10 joy', ic: 'home' },
  palace15: { t: 'Xotira saroyi', s: '15 joy', ic: 'home' },
  palace20: { t: 'Xotira saroyi', s: '20 joy', ic: 'home' },
  palaceTest: { t: "Xarid ro'yxati", s: '20 narsa, 24 soat', ic: 'home' },
  people: { t: 'Odamni kuzatish', s: '2 daqiqa + 10 detal', ic: 'user' },
  person: { t: 'Odam rasmi', s: '20 soniya, 8 savol', ic: 'user' },
  changed: { t: "Nima o'zgardi?", s: '3 ta o\'zgarish, 1 daqiqa', ic: 'swap' },
  deep20: { t: 'Chuqur diqqat', s: '10-50 daqiqa bitta ish', ic: 'target' },
  deep25: { t: 'Chuqur diqqat', s: '25 daqiqa', ic: 'target' },
  digitsFaces: { t: 'Raqam va yuzlar', s: "20 xona + 5 ism", ic: 'hash' },
  digits20: { t: 'Raqam xotirasi', s: '20 xona', ic: 'hash' },
  digits30: { t: 'Raqam xotirasi', s: '30 xona, 5 daqiqa', ic: 'hash' },
  faces5: { t: 'Yuz va ismlar', s: '5 kishi', ic: 'user' },
  sudoku: { t: 'Sudoku', s: "darajaga qarab", ic: 'grid' },
  sudokuHard: { t: 'Sudoku', s: 'qiyin', ic: 'grid' },
  math10: { t: "Og'zaki hisob", s: "10 ta ko'paytirish", ic: 'hash' },
  base0: { t: "Boshlang'ich o'lchov", s: '5 qism', ic: 'flask' },
  base8: { t: "8-hafta o'lchovi", s: '5 qism', ic: 'flask' },
  base16: { t: "16-hafta o'lchovi", s: '5 qism', ic: 'flask' },
  roomScene: { t: 'Xona kuzatuvi', s: "16-30 narsa, tanib olish", ic: 'eye' },
  roomBase: { t: 'Xona kuzatuvi', s: '24 narsa, 1 daqiqa', ic: 'eye' },
  room: { t: 'Xona kuzatuvi', s: '1 daqiqa qarash', ic: 'eye' },
  order: { t: 'Ketma-ketlik', s: "narsalar tartibini eslash", ic: 'link' },
  xPause: { t: "O'ylab javob", s: "javobdan oldin to'xtash", ic: 'pause' },
  xNo: { t: 'Qisqa rad etish', s: "bahonasiz «yo'q»", ic: 'x' },
  xVoice: { t: 'Ovoz va qomat', s: 'sekin, aniq, tik', ic: 'user' },
  xTalk: { t: 'Muloqot', s: 'ochiq savol va qaytarish', ic: 'bell' },
  xControl: { t: "To'xtash o'yini", s: "o'zini boshqarish", ic: 'target' },
  xTime: { t: 'Kun rejasi', s: '3 ish, vaqti bilan', ic: 'cal' },
  xPressure: { t: 'Bosimga tayyorgarlik', s: 'quti nafas va vaqt bosimi', ic: 'wind' },
  xNego: { t: 'Muzokara', s: 'savdolashish va sotish', ic: 'swap' }
};

/* band kun: haftaning mashqi o'rniga shu ko'nikmaning 3-5 daqiqalik varianti; ro'yxatda yo'g'i o'zi qoladi */
Z.SHORT = { breathDescribe: 'breath3', deep20: 'breath3', look: 'scene', people: 'person', digitsFaces: 'digits20', breath10: 'breath3', sudoku: 'order' };

Z.FREE = ['scene', 'roomScene', 'person', 'changed', 'order', 'link15', 'palace10', 'digits20', 'faces5', 'sudoku', 'math10', 'breath10', 'deep20'];

Z.WORDS = ("choynak daryo qalam tulki kalit oyna bulut non soat arqon gilam tog' qo'ng'iroq olma eshik chiroq baliq kitob tuz yelkan " +
  "anor qovun tarvuz uzum shaftoli o'rik behi yong'oq sabzi piyoz sholg'om karam qalampir limon banan " +
  "ot sigir qo'y echki tuya eshak it mushuk sichqon quyon bo'ri ayiq sher yo'lbars fil maymun kaptar burgut qarg'a laylak " +
  "toshbaqa ilon qurbaqa chumoli asalari kapalak o'rgimchak chigirtka " +
  "stol stul karavot shkaf javon deraza parda yostiq ko'rpa ko'zgu taroq sovun sochiq chelak supurgi qoshiq vilka pichoq kosa piyola " +
  "qozon tova shisha qopqoq quti sumka hamyon kalitcha qaychi igna ip tugma etik tufli shlyapa do'ppi qo'lqop sharf ko'ylak shim kamar " +
  "velosiped mashina avtobus poyezd samolyot kema qayiq g'ildirak rul chamadon xarita kompas fonar " +
  "gitara do'mbira nog'ora surnay skripka pianino " +
  "maktab bozor masjid ko'prik minora qal'a bog' quduq favvora hovuz ariq dala o'rmon cho'l orol vulqon g'or sharshara " +
  "quyosh oy yulduz kamalak chaqmoq qor yomg'ir shamol tuman muz olov tutun " +
  "toj qilich qalqon kamon nayza o'q tanga oltin kumush olmos marjon uzuk sirg'a " +
  "lampa telefon kompyuter televizor radio kamera soatcha batareya magnit robot raketa sun'iy-yo'ldosh teleskop mikroskop " +
  "pichan somon g'isht tosh qum loy taxta mix bolg'a arra belkurak ketmon o'roq " +
  "chinor tol terak archa qayin gul atirgul lola qoqio't kaktus barg ildiz shox urug' " +
  "palov somsa lag'mon manti shirchoy qatiq asal murabbo shakar qand pishloq tuxum sut qaymoq").split(' ').filter(Boolean);

Z.GROCERY = ("non sut tuxum guruch kartoshka piyoz sabzi pomidor bodring olma banan limon shakar tuz choy qahva un sariyog' pishloq qatiq " +
  "go'sht tovuq baliq makaron yog' asal murabbo yong'oq mayiz uzum anor sovun tish-pastasi shampun sochiq-qog'oz gugurt sham batareya " +
  "qand pechenye shokolad sharbat suv qalampir sarimsoq ko'kat karam tarvuz qovun").split(' ');

Z.NAMES = ("Aziz Bekzod Dilshod Farrux Jasur Kamol Laziz Mirzo Nodir Olim Rustam Sardor Temur Ulug'bek Xurshid Shoxrux Otabek Behruz Sanjar Akmal Ilhom Zafar Botir Sherzod " +
  "Aziza Barno Dilnoza Feruza Gulnora Hilola Iroda Kamola Lola Madina Nigora Ozoda Sevara Shahlo Umida Yulduz Zarina Malika Nodira Gavhar Mohira Sitora Munisa Rayhona").split(' ');

Z.LOCI = ['Kirish eshigi', 'Poyabzal javoni', 'Ko\'zgu', 'Kiyim ilgich', 'Oshxona eshigi', 'Muzlatgich', 'Gaz plita', 'Oshxona stoli', 'Deraza tokchasi', 'Divan',
  'Televizor', 'Gilam', 'Kitob javoni', 'Yotoq eshigi', 'Karavot', 'Shkaf', 'Yozuv stoli', 'Hammom eshigi', 'Rakovina', 'Balkon',
  'Balkon panjarasi', 'Gul tuvagi', 'Zinapoya', 'Pochta qutisi', 'Hovli darvozasi', 'Mashina joyi', 'Ko\'cha chirog\'i', 'Bekat', 'Do\'kon eshigi', 'Daraxt'];

Z.LOCI_B = ['Bino kirishi', 'Qorovul joyi', 'Zinapoya', 'Lift', 'Koridor', 'Xona eshigi', 'Ilgich', 'Mening stolim', 'Kompyuter', 'Deraza', 'Doska', 'Javon', 'Choy burchagi', 'Majlis xonasi', 'Printer', 'Oshxona', 'Kassa', 'Hovli', 'Avtoturargoh', 'Darvoza'];

Z.SHAPES = ['tuxum (0)', 'qalam (1)', 'oqqush (2)', "tuya o'rkachi (3)", 'yelkan (4)', "ilmoq (5)", 'filning xartumi (6)', "bumerang (7)", 'qor odam (8)', 'pufak va ip (9)'];
