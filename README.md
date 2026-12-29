# Tramplin — Pentest kursi landing sahifasi

HTML + Tailwind CSS + oddiy JavaScript.

## Fayllar
- `index.html` — sahifa (o'zbekcha matnlar shu yerda)
- `i18n.js` — ruscha tarjima
- `app.js` — til almashtirish, forma, telefon maskasi, analitika, UTM
- `styles.css` — tayyor (kompilyatsiya qilingan) Tailwind CSS
- `src/input.css`, `tailwind.config.js` — Tailwind manbasi (ranglar, shriftlar)
- `fonts/` — shriftlar (Inter Tight, Inter, JetBrains Mono — Helvetica o'rnatilmagan qurilmalar uchun)
- `img/` — Guidebook'dan olingan brend rasmlari va pattern, Google'ga bog'liq emas

## Dizaynni o'zgartirsangiz
```
npm install
npm run build     # styles.css ni qayta yig'adi
npm run dev       # o'zgarishlarni kuzatib turadi
```

## Serverga qo'yishdan oldin
1. Vercel Project Environment Variables bo'limida `BOT_TOKEN` va `CHAT_ID` ni Production uchun saqlang. Tokenni GitHub'ga yuklamang.
2. Botga `/start` yuboring (guruh uchun botni guruhga qo'shing va yozish huquqini bering).
3. GitHub'ga push qiling va Vercel yangi Production deploy'ni tugatganini tekshiring. `GET /api/lead` 405 JSON qaytarishi kerak.
4. Saytdagi 5 qadamli formani yakunlab, botga xabar kelishini tekshiring. Qisqa formalar telefonni asosiy formaga o'tkazadi, alohida lid yubormaydi.
5. `TRAMPLIN_CONFIG` ga analitika ID'larini yozish ixtiyoriy.

API xatolari: `CONFIG_MISSING` — Vercel sozlamalari; `TELEGRAM_REJECTED` — token, chat ID yoki bot huquqlari; `TELEGRAM_UNAVAILABLE` — Telegram bilan aloqa. Vercel Logs'da xavfsiz diagnostika mavjud.

## v6: ro'yxatdan o'tish
- Har bir bo'lim ostida qisqa forma (telefon + hudud). Bosilganda pastdagi bosqichma-bosqich formaga o'tadi, raqam va hudud avtomatik to'ldiriladi.
- Bosqichli forma 5 qadam: ism → telefon → hudud → format → daraja.
- `/api/lead` ga yuboriladigan ma'lumotda yangi maydonlar bor: `region` va `level`. Telegram xabarida ikkala maydon ham ko'rsatiladi.
- "Ustozlar" bo'limidagi "Ism Familiya" va rasmlarni haqiqiy ustozlar bilan almashtiring (index.html'da izoh bor).

## v7
- 4 xil qisqa forma: bosh qism (telefon), terminal bloki (telefon + hudud), "To'liq dasturni olish", bo'lib to'lash kalkulyatori.
- `/api/lead` ga qo'shimcha `source` (hero / terminal / program / calculator / wizard) va `months` (kalkulyatorda tanlangan muddat) yuboriladi — qaysi forma ko'proq ariza olib kelayotganini ko'rasiz.
- "To'liq dasturni olish" formasi: menejer mijozga dasturni yuborishi kerak (PDF tayyorlab qo'ying).

## v9
- v7 tuzilmasi o'zgarmagan (4 ta qisqa forma + 5 qadamli asosiy forma).
- Qo'shilgan animatsiyalar: sahifa ochilishi, raqamlar sanalishi, rasmlar sekin kattalashishi, tepadagi o'qish chizig'i, tugma yaltirashi, kartalar egilishi, qadamlar surilib almashishi. "Harakatni kamaytirish" yoqilgan qurilmalarda o'chadi.

## v10
- Ustozlar: NAMUNA ismlar, brend uslubidagi bosh harfli kartalar (rasm o'rniga). Saytni chiqarishdan oldin haqiqiy ism, lavozim va rasmlarga almashtiring.
- Terminal blokidagi hudud tanlash — tugmalar (ochiluvchi ro'yxat o'rniga).
- "Tramplin uslubi" galereyasi (bloknot, kiyim, lightbox) olib tashlandi; afzalliklarda laboratoriya illyustratsiyasi, manzilda xarita illyustratsiyasi.
- Natija bo'limida Tramplin sertifikati namunasi (logotip, muhr, imzo joyi). Haqiqiy sertifikat dizayni bo'lsa, rasm sifatida almashtiring.

## v11 — mayda detallar
- Ro'yxatdan o'tgandan keyin: animatsiyali belgi, brend rangidagi konfetti, kiritilgan ma'lumotlar (telefon yashirilgan holda), "Keyingi qadamlar" va Telegram tugmasi.
- Yuborilayotganda tugmada aylanuvchi belgi; xatoda maydon silkinadi va bildirishnoma chiqadi; to'g'ri raqamda yashil belgi.
- Qisqa formalarda "✓ Saqlandi" va bildirishnoma; menyuda faol bo'lim chizig'i; mobil menyu animatsiyasi (burger → X); savol-javob silliq ochiladi; "Yuqoriga" tugmasi.
- Tuzatildi: telefondagi pastki "Bepul konsultatsiya" paneli endi to'g'ri chiqadi.

## v12
- "Manzil" oldidan to'liq ekranli Tramplin binosi bo'limi: fon rasmi aylantirganda yaqinlashib-uzoqlashadi, to'xtab turganda sekin "nafas oladi" (img/building-hero.webp).

## v13
- Bosh qismdagi "Yangi guruhga qabul ochiq" yozuvi olib tashlandi; nuqtali (·) yozuvlar boshqa belgilarga almashtirildi.
- Savol-javob: akkordeon — bittasi ochilsa boshqasi yopiladi, silliq animatsiya bilan.

## v14
- Xaritadagi belgida Tramplin logotipi to'g'ri shaklga keltirildi.
- "hakerlardan" -> "xakerlardan" (imlo bir xil bo'ldi).

## v8
- Telefon so'raydigan formalar uchta qoldi: bosh qism, "To'liq dasturni olish" va asosiy forma. Kalkulyator tugmasi asosiy formaga olib boradi (Online format va muddat tanlangan holda).
- "Ustozlar" bo'limi `hidden`: haqiqiy ism va rasmlar qo'yilgach, index.html'da `hidden` ni o'chiring.
- `og.jpg` — havola ulashilganda chiqadigan rasm.
- `/api/lead?check=1` diagnostikasi olib tashlandi.
