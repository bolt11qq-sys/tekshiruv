# Ziyrak

Kuzatish, diqqat va xotirani 8 hafta davomida har kuni mashq qiladigan o'zbekcha ilova (26 haftalik rejaning birinchi 2 oyi).

## Ichida nima bor

- **Bugun:** kunlik 3 ish (bilim, haftaning mashqi, kun yozuvi), ketma-ket kunlar, hafta kunlari.
- **Mashqlar:** 8 hafta va 11 ta erkin mashq: nafas sanash, chuqur diqqat, joy va rasm kuzatuvi, odam kuzatuvi, "Nima o'zgardi?", so'z zanjiri, xotira saroyi, raqamlar, yuz va ismlar, og'zaki hisob, Sudoku.
- **Sinovlar:** yakshanba sinovlari, boshlang'ich va 8-hafta o'lchovi (5 qism), 1 va 24 soatlik eslash.
- **O'sish:** seriya, ikki o'lchovni solishtirish, 56 kunlik xarita, mashq natijalari.

Natijalar telefonning o'zida saqlanadi (internet kerak emas). Sozlamalarda nusxa olish va nusxadan tiklash bor.

## APK

Har `main` ga yuklanganda GitHub Actions APK yasaydi: **Actions → APK → oxirgi yashil ishga tushirish → Artifacts → ziyrak-apk**. Zip ichidagi `ziyrak.apk` ni telefonga o'rnating (noma'lum manbadan o'rnatishga ruxsat so'raladi). Bu debug imzoli APK.

## Tuzilishi

- `web/`: ilovaning o'zi (HTML, CSS, JS, shriftlar, 3D rasmlar). Brauzerda `web/index.html` ni ochsa ham ishlaydi.
- `android/`: `web/` ni ochadigan WebView o'rami (Kotlin, AndroidX'siz, minSdk 24). INTERNET ruxsati yo'q.
- `tests/check.js`: brauzersiz tekshiruv (`node tests/check.js web`).

Shriftlar: Unbounded va Manrope, SIL Open Font License 1.1.
