# Persian Markdown Preview · پیش‌نمایش Markdown فارسی

فایل‌های Markdown فارسی را با متن راست‌چین، کد چپ‌چین و نمودارهای Mermaid پیش‌نمایش بگیرید و به PDF تبدیل کنید. فایل محلی و متن پیست‌شده داخل مرورگر پردازش می‌شوند.

> A browser-based Markdown viewer for Persian and RTL text, with Mermaid diagrams and PDF export.

## پیش‌نمایش

| پوستهٔ روشن | پوستهٔ تیره |
| :---: | :---: |
| [![گردش‌کار انتشار با نمودار Mermaid در پوستهٔ روشن](docs/screenshots/desktop-light.webp)](docs/screenshots/desktop-light.webp) | [![راهنمای پایش سرویس با فلوچارت و نمونه‌کد در پوستهٔ تیره](docs/screenshots/desktop-dark.webp)](docs/screenshots/desktop-dark.webp) |

<details>
<summary>نمای موبایل و راهنمای خروجی PDF</summary>

<p>
  <a href="docs/screenshots/mobile-dark.webp"><img src="docs/screenshots/mobile-dark.webp" alt="چک‌لیست فارسی و نمودار Mermaid در نمای موبایل" width="242"></a>
  <a href="docs/screenshots/mobile-pdf-light.webp"><img src="docs/screenshots/mobile-pdf-light.webp" alt="راهنمای خروجی PDF در پوستهٔ روشن موبایل" width="242"></a>
</p>

</details>

## امکانات

- باز کردن فایل محلی تا ۲ مگابایت، پیست متن یا باز کردن لینک عمومی Markdown با پارامتر `?url=`. سرور فایل باید دسترسی CORS را مجاز کند.
- نمایش جدول، پانویس، فهرست کارها، کال‌اوت‌های GitHub و کد با برجسته‌سازی سینتکس.
- رندر Mermaid و ۳۵ پوستهٔ daisyUI به‌همراه حالت هماهنگ با سیستم.
- خروجی PDF در اندازهٔ A4 با پالت روشن و حفظ نمودارها و لینک‌ها. در پنجرهٔ چاپ، مقصد را روی **Save as PDF** بگذارید.

## اجرا و ساخت

```bash
npm ci
npm run dev
```

با `npm run build` نسخهٔ قابل انتشار در پوشهٔ `dist` ساخته می‌شود. برای بررسی کد هم `npm run lint` را اجرا کنید.

## مجوز

[MIT](LICENSE)
