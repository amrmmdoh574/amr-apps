# Amr Apps

موقع التطبيقات. صفحة واحدة، من غير أي مكتبات: `index.html` + `style.css` + `app.js`، وكل المحتوى بيتقرأ من `apps.json`.

## الملفات

- `index.html` — الهيكل بس.
- `style.css` — التصميم (دارك + ذهبي، RTL، خط IBM Plex Sans Arabic مستضاف في `fonts/`).
- `app.js` — بيقرأ `apps.json` ويرسم الصفحة الرئيسية وصفحة كل تطبيق. العنوان بيتغيّر بـ`#/id`.
- `apps.json` — كل حاجة: بيانات الموقع + قائمة التطبيقات.
- `assets/icons/` — أيقونة كل تطبيق (مربعة، 512×512 أحسن حاجة).
- `assets/shots/` — لقطات الشاشة.
- `apps/` — ملفات APK.
- `.nojekyll` — بيخلي GitHub Pages يخدم الملفات زي ما هي.

## إزاي تضيف تطبيق

1. حط الأيقونة في `assets/icons/` واللقطات في `assets/shots/` والـAPK في `apps/`.
2. زوّد عنصر جديد في مصفوفة `apps` جوه `apps.json` بالشكل ده:

```json
{
  "id": "short-name",
  "name": "اسم التطبيق",
  "tagline": "سطر واحد يوصّفه",
  "version": "1.0",
  "size": "3.2 ميجابايت",
  "android": "7.0",
  "permissions": "ولا إذن",
  "network": "مش محتاج نت",
  "icon": "assets/icons/short-name.png",
  "letter": "ا",
  "badge": null,
  "description": ["فقرة", "فقرة"],
  "note": { "title": "عنوان", "body": "نص" },
  "screenshots": [{ "src": "assets/shots/shot-1.png", "caption": "وصف اللقطة" }],
  "file": "apps/Name-1.0.apk",
  "fileName": "Name-1.0.apk",
  "hidden": false
}
```

- `id` هو اللي بيظهر في اللينك (`#/short-name`) وبيتغير منه العنوان.
- `icon` لو `null`، الصفحة بتحط حرف من `letter` في مربع بدال الأيقونة.
- `badge` زي «تجريبي»، ولو `null` مش بيظهر.
- `note` و`screenshots` ممكن يكونوا فاضيين (`null` و`[]`)، والصفحة بتتعامل معاهم.
- `hidden: true` بيشيل التطبيق من الموقع من غير ما تمسحه.

## النشر

GitHub Pages بيخدم من فرع `main` في الروت، فكل push بينشر لوحده في حدود دقيقة.
