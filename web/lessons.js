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
    ['Tayyorgarlik', "Telefonni boshqa xonaga qo'ying, suv va qalamni oldindan tayyorlang, bitta aniq maqsad yozing."],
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
  ], ex: "Haftalik hisobotda eng sust ko'nikma \"Raqamlar\" chiqsa, har kuni 5 daqiqa raqam mashqini qo'shing." }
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
  8: [["Hammasi birga", "Bitta kino sahnasini ko'ring: detallarni yozing, qahramon ismlarini eslang, voqealar tartibini ayting.", 'c'], ["Eng sust", "Haftalik hisobotdagi eng sust ko'nikmani kundalik hayotda 10 daqiqa ishlating.", 'c'], ["Do'stga o'rgating", "Bitta usulni (masalan, saroy) yaqiningizga 5 daqiqada tushuntiring.", 'c']]
};
