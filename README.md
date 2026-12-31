# Ziyrak

Kuzatish, diqqat va xotirani har kuni mashq qiladigan o'zbekcha ilova: 16 haftalik reja, keyin muddatsiz shaxsiy reja.

## Ichida nima bor

- **Bugun:** kunlik 3 ish (bilim, haftaning mashqi, kundalik), "Band kunim" qisqa rejimi, hayotiy topshiriq, takrorlash navbati, bilim kartalari, hafta darsi.
- **Mashqlar:** 16 hafta va 13 ta erkin mashq: nafas sanash, chuqur diqqat, joy, rasm va xona kuzatuvi, odamlar, "Nima o'zgardi?", ketma-ketlik, so'z zanjiri, xotira saroyi, raqamlar, yuz va ismlar, og'zaki hisob, Sudoku.
- **Moslashuvchan qiyinlik:** kunlik va erkin mashqlar ikki marta yaxshi natijadan keyin qiyinlashadi, zaif natijadan keyin yengillashadi. Sinov va o'lchovlar solishtirish uchun o'zgarmaydi.
- **Aniq o'lchov:** nafas har nafasda tugma bilan sanaladi, chuqur diqqatda "xayolingiz ishdamidi?" tekshiruvlari, xona kuzatuvi tanib olish testi bilan, joy kuzatuvi surat bilan va har detal alohida tekshiriladi.
- **Tahlil:** har natijadan keyin nimada xato bo'lgani va keyingi safar uchun bitta maslahat.
- **Takrorlash:** so'z, saroy, raqam va yuzlar 1 soat, 1, 3 va 7 kundan keyin; bilim kartalari 1, 3, 7, 14, 30 kunda.
- **Sinovlar:** yakshanba sinovlari, boshlang'ich va har 8 haftalik o'lchov (5 qism).
- **O'sish:** seriya (7 kunda bir marta dam olish mumkin), ikki o'lchovni solishtirish, 56 kunlik xarita, darajalar, eslab qolish foizi, haftalik hisoblar (eng sust ko'nikma va rekordlar).
- **Xarakter yo'li (2.1):** har kuni 5-10 daqiqa. Har hafta bitta mavzu (8 ta navbat bilan): o'ylab javob, qisqa rad etish, ovoz va qomat, muloqot, o'zini boshqarish, intizom va vaqt, bosimga tayyorgarlik, muzokara. Har birida darajali mashq, qisqa dars, hayotiy topshiriq va tahlil. Bundan tashqari kunlik jasorat (5 daraja, qo'rquv 0-10 bilan), "To'xta" 90 soniyalik taymeri va 3 savolli kundalik.
- **Android:** kunlik eslatma (Sozlamalarda), "Ovoz va qomat" uchun mikrofon (ruxsat so'raladi, yozuv telefonda qoladi).

Natijalar telefonning o'zida saqlanadi (internet kerak emas). Sozlamalarda nusxa olish va nusxadan tiklash bor.

## APK

Har `main` ga yuklanganda GitHub Actions APK yasaydi: **Actions → APK → oxirgi yashil ishga tushirish → Artifacts → ziyrak-apk**. Zip ichidagi `ziyrak.apk` ni telefonga o'rnating (noma'lum manbadan o'rnatishga ruxsat so'raladi). `ZIYRAK_KALIT` va `ZIYRAK_PAROL` maxfiy sozlamalari (Settings → Secrets and variables → Actions) bo'lsa, APK doimiy kalit bilan imzolanadi va eski versiya ustiga o'rnatiladi. Ular bo'lmasa, har yig'ishda kalit boshqa bo'ladi.

## Tuzilishi

- `web/`: ilovaning o'zi (HTML, CSS, JS, shriftlar, 3D rasmlar). Brauzerda `web/index.html` ni ochsa ham ishlaydi.
- `android/`: `web/` ni ochadigan WebView o'rami (Kotlin, AndroidX'siz, minSdk 24). INTERNET ruxsati yo'q. Ruxsatlar: titrash, bildirishnoma, qayta yoqilganda eslatmani tiklash va mikrofon.
- `tests/check.js`: brauzersiz tekshiruv (`node tests/check.js web`).
- `sinov/`: Chrome'dagi to'liq sinovlar (`node sinov/hammasi.mjs`).

Shriftlar: Unbounded va Manrope, SIL Open Font License 1.1.
