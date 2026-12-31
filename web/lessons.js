/* Ziyrak: haftalik qisqa darslar va hayotiy topshiriqlar */
window.Z = window.Z || {};

/* each lesson: cards [title, text]; ex = worked example; img = 3D image */
Z.LESSONS = {
  1: { t: "Diqqat qanday o'sadi", img: 'i-nafas', cards: [
    ['Diqqat mushakdek', "Diqqat \"bor yoki yo'q\" emas. Xayol har doim qochadi. Mashq qochishni to'xtatish emas, qochganini tezroq sezib, qaytishdir."],
    ['Nafas sanash', "Har nafas chiqarganda ekranga tegasiz: 1, 2, 3... 8. To'qqizinchi nafasda boshqa tugmani bosasiz va yana 1 dan boshlaysiz. Ilova adashganingizni o'zi sezadi."],
    ['Adashsangiz', "Hisobni yo'qotdingizmi? \"Adashdim\" tugmasini bosing va 1 dan boshlang. Bu xato emas, sezganingiz uchun ball."],
    ['Buyumni tasvirlash', "5 daqiqa bitta buyumga qarab, uni ichingizda tasvirlang: shakli, rangi, yuzasi, chiziqlari, soyasi. Gap tugasa, kichikroq detalga o'ting."]
  ], ex: "Masalan: \"Piyola. Oq, chetida ko'k chiziq. Ichida choy izi. Pastki qismida kichik darz...\"" },
  2: { t: 'Kuzatish: qarash emas, ko\'rish', img: 'i-kuzatish', cards: [
    ['Nega ko\'rmaymiz', "Miya tanish narsalarni \"umumlashtirib\" ko'radi. Kuzatuvchi esa aniq detallarni ataydi: rang, son, joy, holat."],
    ['4 savol usuli', "Har narsaga 4 savol bering: qanday rangda? nechta? qayerda turibdi? qanday holatda (ochiq, yangi, singan)?"],
    ['Zonalab qarash', "Joyni bo'laklarga bo'ling: chapdan o'ngga, yuqoridan pastga. Har zonani alohida \"o'qing\"."],
    ['Tekshirish', "Qaramasdan yozgach, suratga solishtiring. Ilova har detalni to'g'ri yoki noto'g'ri deb belgilashni so'raydi, shunda aniq son chiqadi."]
  ], ex: "Yomon detal: \"stol\". Yaxshi detal: \"stol chetida 2 ta qizil qalam, biri qopqoqsiz\"." },
  3: { t: "Bog'lash usuli", img: 'i-zanjir', cards: [
    ["Miya hikoyani yaxshi eslaydi", "Alohida so'zlarni eslash qiyin. Ularni bitta g'alati hikoyaga ulasangiz, bir so'z keyingisini \"tortib\" chiqaradi."],
    ['3 qoida', "1) Harakat: narsalar nimadir qiladi. 2) Bo'rttirish: juda katta, juda ko'p, juda kulgili. 3) Tuyg'u: hid, ovoz, og'riq, kulgi."],
    ['3 sahna', "15 so'zni 3 ta sahnaga bo'ling (5 tadan). Har sahnaning o'z joyi bo'lsin: oshxona, ko'cha, tog'."],
    ['Takrorlash', "Ilova so'zlarni 1 soatdan, keyin 1, 3 va 7 kundan keyin so'raydi. Har eslash xotirani mustahkamlaydi."]
  ], ex: "choynak, daryo, qalam → ulkan choynak daryoni ichib bo'ldi, tubidan qalam chiqib, osmonga yozdi..." },
  4: { t: 'Xotira saroyi', img: 'i-saroy', cards: [
    ['Joy xotirasi kuchli', "Uyingizdagi yo'lni hech o'ylamay eslaysiz. Saroy usuli shu kuchdan foydalanadi: eslanadigan narsalarni tanish joylarga qo'yasiz."],
    ['Saroyni qurish', "Eshikdan boshlab 10-20 ta aniq joy tanlang, har doim bir xil tartibda. Joylar bir-biriga o'xshamasin."],
    ['Joylash', "Har joyda narsani o'sha joy bilan \"to'qnashtiring\": eshik dastasiga non osilgan, ko'zgudan sut oqyapti."],
    ['Eslash', "Ichingizda yo'l bo'ylab yuring va har joyda nima turganini ko'ring. Teskari yurish ham ishlaydi."]
  ], ex: "1. Kirish eshigi: eshikka ulkan tuxum yopishgan. 2. Poyabzal javoni: tuflilar ichida guruch qaynayapti..." },
  5: { t: "Odamlarni kuzatish", img: 'i-odam', cards: [
    ['Ko\'rganni yozing, taxminni emas', "\"U asabiy\" taxmin. \"U ikki marta soatiga qaradi\" kuzatuv. Avval faqat kuzatuvni yig'ing."],
    ['Boshdan oyoqqa', "Bosh va soch, yuz va ko'zoynak, ust kiyim, qo'llar va ular ushlagan narsa, oyoq kiyim. Har doim shu tartibda."],
    ['Odatiy holat', "Odamning odatiy holatini biling. Muhimi o'zgarish: tezroq gapirish, qo'l harakati ko'payishi."],
    ['Odob', "Begona odamni yashirincha kuzatmang va suratga olmang. Videolar, kino sahnalari va rozilik bergan yaqinlar bilan mashq qiling."]
  ], ex: "Kuzatuv: \"chap qo'lida soat, ko'ylagi yo'l-yo'l, bir marta burnini qashidi\"." },
  6: { t: 'Chuqur diqqat', img: 'i-diqqat', cards: [
    ['Bitta ish', "Har ish almashtirganda miyada \"qoldiq\" qoladi va diqqat bo'linadi. 20 daqiqa faqat bitta ish."],
    ['Tayyorgarlik', "Bildirishnomalarni o'chiring, telefonni shu ekranda ko'z oldingizda qoldiring, suv va qalamni oldindan tayyorlang, bitta aniq maqsad yozing."],
    ['Tekshiruv savollari', "Ilova bir necha daqiqada bir marta ohista so'raydi: \"Hozir ishdamidingiz?\" Halol javob bering. Bu xayol qanchalik qochishini aniq o'lchaydi."],
    ['Qaytish', "Chalg'iganingizni sezsangiz, tugmani bosing va 1 soniyada ishga qayting. O'zingizni ayblamang."]
  ], ex: "Maqsad: \"20 daqiqada qiyin Sudokuni yechish\" yoki \"shu bobning 5 sahifasini tushunib o'qish\"." },
  7: { t: 'Raqam va yuz xotirasi', img: 'i-raqam', cards: [
    ['Raqamlar tasvirsiz', "Raqam miya uchun quruq belgi. Har raqamga shakl bering: 1 qalam, 2 oqqush, 8 qor odam. Endi son hikoyaga aylanadi."],
    ['Ikkitalab', "Ikki raqamni bitta sahnaga qo'ying: birinchisi bajaruvchi, ikkinchisi narsa. 48: yelkan qor odamni olib ketyapti."],
    ["Saroyga qo'yish", "Har sahnani saroyning bitta joyiga qo'ying. 20 xonali son 10 ta joyni egallaydi."],
    ['Yuz va ism', "Yuzdagi bitta yorqin belgini toping va ismga o'xshash so'zga bog'lang: jingalak soch, Jasur; katta ko'zoynak, Kamol."]
  ], ex: "73 15 → tuya (3) bumerangni (7) yutdi, qalam (1) ilmoqqa (5) osildi." },
  8: { t: '1-bosqich yakuni', img: 'h-8', cards: [
    ['Nimani o\'rgandingiz', "Diqqatni qaytarish, aniq kuzatish, bog'lash, saroy, raqam va yuzlar. Endi ularni almashtirib mashq qilasiz."],
    ['Eng sust ko\'nikma', "Haftalik hisobot eng sust ko'nikmangizni ko'rsatadi. Har kuni unga qo'shimcha 5 daqiqa ajrating."],
    ['Qayta o\'lchov', "Yakshanba reja boshidagi 5 ta o'lchovni qaytadan qilasiz. Ilova ikkalasini yonma-yon ko'rsatadi."],
    ['Halol gap', "Ilovadagi o'sish ilova mashqlaridagi o'sish. Hayotda ishlatish uchun hayotiy topshiriqlarni ham qiling."]
  ], ex: "Haftalik hisobotda eng sust ko'nikma \"Raqamlar\" chiqsa, har kuni 5 daqiqa raqam mashqini qo'shing." },
  9: { t: "Og'zaki hisob", img: 'i-hisob', cards: [
    ["Bo'laklarga ajrating", "Katta sonni o'nlik va birlikka ajrating, alohida ko'paytirib, qo'shing. Miyaga bitta katta ishdan ko'ra ikkita kichigi oson."],
    ['Yaxlitlang', "Son yaxlit songa yaqin bo'lsa, yaxlitlang va farqini ayiring: 19 o'rniga 20 oling, keyin bittasini qaytaring."],
    ['Oraliq natijani ayting', "Oraliq sonni ichingizda bir marta ayting. Xotirada turgan son shunda yo'qolib qolmaydi."]
  ], ex: "19 × 14: 20 × 14 = 280, undan 14 ni ayirsak, 266." },
  10: { t: 'Mantiqiy fikrlash', img: 'i-sudoku', cards: [
    ["To'laroq joydan boshlang", "Eng ko'p son qo'yilgan qator, ustun yoki kvadratni toping. U yerda variantlar eng kam."],
    ["Yo'q qilish usuli", "\"Bu yerga nima tushadi?\" emas, \"nima tusha olmaydi?\" deb so'rang. Bitta variant qolsa, javob shu."],
    ['Taxmin qilmang', "Taxmin xatosi ancha keyin bilinadi. Tiqilib qolsangiz, boshqa qatorga o'ting va keyinroq qayting."]
  ], ex: "Qatorda 3 va 7 yetishmayapti, ustunda 7 bor. Demak, bu katakda 3." },
  11: { t: 'Tartibni eslash', img: 'i-taymer', cards: [
    ['Tartib ham ma\'lumot', "Narsani eslash boshqa, uning o'rnini eslash boshqa. Tartib uchun narsalarni bir-biriga ulash kerak."],
    ['Zanjir', "Har narsa keyingisiga biror ish qilsin: kalit olmani kesdi, olma shlyapaga tushdi."],
    ["Birinchisini mahkamlang", "Zanjir birinchi narsadan boshlanadi. Uni o'zingizga bog'lang: qo'lingizda ushlab turganingizni tasavvur qiling."]
  ], ex: "Kalit, olma, shlyapa → qo'limdagi kalit olmani kesdi, yarmi shlyapaga tushdi." },
  12: { t: 'Xonani eslash', img: 'i-kuzatish', cards: [
    ['Zonalar', "Xonani 3-4 zonaga bo'ling: devor, javon, stol, pol. Har zonaga teng vaqt bering."],
    ['Sanang', "Har zonada nechta narsa borligini sanang. Keyin son yetishmasa, nimadir unutilganini bilasiz."],
    ["Rangni qo'shib ayting", "\"Piyola\" emas, \"yashil piyola\" deng. Tanib olishda ko'p xato aynan rangdan chiqadi."]
  ], ex: "Javon: 4 ta narsa, ko'k soat, qizil kitob, yashil piyola, sariq quti." },
  13: { t: 'Ism va yuz', img: 'i-yuz', cards: [
    ['Avval eshiting', "Ismni ko'pincha unutmaymiz, umuman eshitmay qolamiz. Tanishganda ismni ovoz chiqarib qaytaring."],
    ['Bitta belgi', "Yuzdagi eng ko'zga tashlanadigan belgini tanlang va ismga o'xshash so'z bilan bog'lang."],
    ['Uch marta', "Suhbat boshida, o'rtasida va xayrlashganda ismini ayting."]
  ], ex: "Lola, jingalak soch → sochlari orasida lola ochilgan." },
  14: { t: "Ko'proq ma'lumot", img: 'i-saroy', cards: [
    ['Bitta joyga ikki narsa', "Bir joyga ikki narsani bitta sahna qilib qo'ysangiz, 20 joy 40 narsani sig'diradi."],
    ['Saroylarni almashtiring', "Kecha ishlatgan joylarda eski tasvirlar qoladi. Ikki-uch saroydan navbat bilan foydalaning."],
    ["Kechqurun bir o'tish", "Uxlashdan oldin saroydan bir marta o'ting. Qisqa takrorlash ertangi natijani ko'taradi."]
  ], ex: "Eshik: qor odam (8) oqqushni (2) quchoqlab turibdi, demak 82." },
  15: { t: 'Bosimda aniqlik', img: 'i-nafas', cards: [
    ['Bosim fikrni toraytiradi', "Shoshganda yurak tezlashadi va e'tibor torayadi. Bu tabiiy, uni mashq bilan boshqarsa bo'ladi."],
    ['Quti nafas', "4 soniya oling, 4 ushlang, 4 chiqaring, 4 ushlang. Boshlashdan oldin 3 marta takrorlang."],
    ['Aniqlik birinchi', "Avval to'g'ri, keyin tez. Tezlik aniqlik ortidan o'zi keladi."]
  ], ex: "«Agar shoshib qolsam, bitta sekin nafas chiqaraman va keyin javob beraman.»" },
  16: { t: '2-bosqich yakuni', img: 'x-bosqich', cards: [
    ["Bu hafta nima bo'ladi", "Har kuni eng sust ko'nikmalaringizdan biri chiqadi. Yakshanba 5 qismli o'lchovni qayta qilasiz."],
    ['Keyin nima', "17-haftadan shaxsiy reja boshlanadi: ilova har kuni sust ko'nikmani tanlaydi, har 8 haftada o'lchov bo'ladi."],
    ['Halol gap', "Mashqda o'sish hayotda o'zi paydo bo'lmaydi. Har kuni bitta usulni haqiqiy ishda qo'llang."]
  ], ex: "Ro'yxatni qog'ozsiz eslash, yangi tanishning ismini aytish, 25 daqiqa telefonsiz ishlash." }
};

/* real-life missions: one is suggested each day of the week */
Z.MISSIONS = {
  1: [["Navbatda diqqat", "Navbat yoki transportda 3 daqiqa nafasingizni 1 dan 9 gacha sanang. Telefonga qaramang.", 'n'], ["Bitta ish", "Choy ichayotganda faqat choy iching: ta'mi, issiqligi, hidi. 2 daqiqa.", 'n'], ["Ovozlar", "1 daqiqa ko'zingizni yumib, eshitgan ovozlaringizni sanang. Keyin yozing.", 'c']],
  2: [["Do'kon narxlari", "Do'konda 8 ta mahsulotning narxini eslab qoling. Uyda yozing, chek yoki suratga qarab tekshiring.", 'p'], ["Yo'l bo'yi", "Uyga qaytishda yo'lda ko'rgan 10 ta aniq narsani eslab qoling va uyda yozing.", 'c'], ["Stol surati", "Ish stolingizni suratga oling, 1 daqiqa qarang, keyin yopib, 15 detal yozing va suratga solishtiring.", 'p']],
  3: [["Xarid ro'yxati", "Bugungi xarid ro'yxatini qog'ozsiz, hikoya bilan yodlang. Do'konda eslab oling.", 'c'], ["Telefon raqami", "Bitta yaqin odamingizning telefon raqamini hikoya bilan yodlang va ertaga tekshiring.", 'c'], ["Kun hikoyasi", "Kechqurun bugungi 10 ta voqeani tartib bilan yozing.", 'c']],
  4: [["Saroydagi ishlar", "Ertangi 10 ta ishni saroyingizga joylang. Ertalab qog'ozsiz ayting.", 'c'], ["Teskari yurish", "Saroyingizdagi joylarni teskari tartibda, oxiridan boshiga ayting.", 'c'], ["Yangi saroy", "Ish yoki o'qish joyingizda 10 ta joydan ikkinchi saroy quring.", 'c']],
  5: [["Ovozsiz sahna", "Bitta intervyuni 2 daqiqa ovozsiz ko'ring va 10 detal yozing. Qayta ko'rib tekshiring.", 'c'], ["Oila suhbati", "Kechki ovqatda birovning (roziligi bilan) gapirish uslubidagi 3 ta odatni payqang.", 'c'], ["O'zingiz", "Ko'zguda o'zingizga qarab, hayajonlanganingizdagi 2 ta belgini toping.", 'c']],
  6: [["25 daqiqa", "Bitta muhim ishni telefonni boshqa xonaga qo'yib, 25 daqiqa uzluksiz qiling.", 'c'], ["Bildirishnomasiz soat", "1 soat bildirishnomalarni o'chirib qo'ying va qanday o'tganini yozing.", 'c'], ["Og'ir matn", "Qiyin maqolaning 2 sahifasini o'qing va asosiy fikrni 3 gapda yozing.", 'c']],
  7: [["Ism yodlash", "Bugun tanishgan yoki eshitgan 3 ta ismni yuz belgisi bilan bog'lang. Kechqurun eslang.", 'c'], ["Mashina raqami", "Uyingiz oldidagi 2 ta mashina raqamini shakllar bilan yodlang va ertaga tekshiring.", 'p'], ["Sana va soatlar", "Bu haftadagi 5 ta muhim sana yoki soatni saroyga joylang.", 'c']],
  8: [["Hammasi birga", "Bitta kino sahnasini ko'ring: detallarni yozing, qahramon ismlarini eslang, voqealar tartibini ayting.", 'c'], ["Eng sust", "Haftalik hisobotdagi eng sust ko'nikmani kundalik hayotda 10 daqiqa ishlating.", 'c'], ["Do'stga o'rgating", "Bitta usulni (masalan, saroy) yaqiningizga 5 daqiqada tushuntiring.", 'c']],
  9: [["Do'kon hisobi", "Savatdagi 5 ta narsaning jami narxini miyada qo'shing. Kassada solishtiring.", 'n'], ["Foiz", "Bugun ko'rgan bitta chegirmaning necha so'm ekanini miyada hisoblang.", 'n'], ["Vaqt hisobi", "Bugungi 5 ta ishga ketadigan daqiqalarni miyada qo'shing. Kechqurun solishtiring.", 'c']],
  10: [["Sabab va natija", "Bugungi bitta muammoning 3 ta mumkin bo'lgan sababini yozing va ortiqchasini chiqarib tashlang.", 'n'], ["Tekshirilgan gap", "Eshitgan bitta gapingizga savol bering: buni qayerdan bilamiz?", 'n'], ["Eng yaxshi yo'l", "Bugungi ishlarni eng kam yurish bilan bajaradigan tartibni tuzing.", 'n']],
  11: [["Kun tartibi", "Kechqurun bugungi 10 ta ishni aniq tartibda ayting.", 'c'], ["Retsept", "Bitta taomning tayyorlash bosqichlarini qog'ozsiz, tartib bilan ayting.", 'c'], ["Yo'l bekatlari", "Yo'ldagi 7 ta bekat yoki binoni tartibi bilan eslang.", 'c']],
  12: [["Boshqa xona", "Mehmonxona yoki idoraga kirganda 1 daqiqa qarang. Chiqqach 10 ta narsani yozing.", 'c'], ["O'zgargan narsa", "Yaqiningizdan xonadagi 3 ta narsani siljitishni so'rang va toping.", 'c'], ["Javon", "Bitta javonga 30 soniya qarang, suratga oling va yozganingizni solishtiring.", 'p']],
  13: [["Ismini ayting", "Bugun bitta odamga ismini aytib murojaat qiling: sotuvchi, qo'shni yoki hamkasb.", 'n'], ["Kechagi odamlar", "Kecha gaplashgan 5 kishining ismi va kiyimini eslang.", 'c'], ["Film qahramonlari", "Bitta film yoki serialdagi 6 qahramon ismini yuzi bilan eslang.", 'c']],
  14: [["Haftalik reja", "Kelasi haftaning 14 ta ishini saroyga joylang va ertaga ayting.", 'c'], ["Muhim raqam", "Bitta kerakli telefon raqamini shakllar bilan yodlang va ertaga tekshiring.", 'c'], ["Kitob bobi", "Bitta bobning 7 ta asosiy fikrini saroyga joylang.", 'c']],
  15: [["Noqulay ish", "Kechiktirib yurgan bitta kichik ishni hozir, 5 daqiqada qiling.", 'n'], ["Nafas va javob", "Bugun bitta qiyin savol oldidan bir marta sekin nafas chiqaring.", 'n'], ["Vaqt chegarasi", "Bitta oddiy ishga 10 daqiqa belgilang va shu vaqtda tugating.", 'n']],
  16: [["Uchta usul", "Bugun uchta usulni ishlating: saroy, ism bog'lash va quti nafas.", 'c'], ["O'zingizga xat", "16 haftada nima o'zgarganini 5 gapda yozing.", 'n'], ["O'rgating", "Yaqiningizga so'z zanjirini o'rgating va 10 ta so'z bilan sinab ko'ring.", 'c']]
};
