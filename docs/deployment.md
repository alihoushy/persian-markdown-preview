# انتشار روی markdown-viewer.ir

خروجی `npm run build` برای ریشهٔ دامنه است. همهٔ محتویات `dist/` را با فایل مخفی `.htaccess` در ریشهٔ عمومی هاست بگذارید. اگر هاست از قبل فایل تنظیمات دارد، ابتدا نسخهٔ پشتیبان بگیرید و قوانین را با تنظیمات موجود ترکیب کنید. پوشهٔ `assets` را پیش از `index.html` بارگذاری کنید.

## تنظیم هاست

هدایت HTTP به HTTPS در هاست فعال است. فایل `.htaccess` برای Apache 2.4 با مجوز FileInfo و ماژول‌های rewrite و headers نوشته شده است. اگر Nginx جلوی Apache باشد، ابتدا نتیجهٔ تست‌های پایین را ببینید. در صورتی که Nginx مستقیماً فایل‌ها را می‌دهد، از مدیر هاست بخواهید معادل این قوانین را با تنظیمات فعلی ادغام کند.

```nginx
# Inside the existing HTTPS server for www.markdown-viewer.ir only
return 301 https://markdown-viewer.ir$request_uri;
```

```nginx
# Inside the HTTPS server for markdown-viewer.ir
if ($request_uri ~ "^/index[.]html(?:[?]|$)") {
    return 301 https://markdown-viewer.ir/$is_args$args;
}

location = /index.html {
    add_header Cache-Control "no-cache";
    set $viewer_robots "";
    if ($args ~* "(^|&)url=") {
        set $viewer_robots "noindex, nofollow";
    }
    add_header X-Robots-Tag $viewer_robots;
}

location ~ "^/assets/.*-[A-Za-z0-9_-]{8}[.](js|css|woff2?)$" {
    add_header Cache-Control "public, max-age=31536000, immutable";
}
```

در Nginx هنگام افزودن `add_header` هدرهای ارث‌رسیده از سطح بالاتر را هم حفظ کنید. برای آدرس‌های ناموجود پاسخ ۴۰۴ را نگه دارید.

## پس از انتشار

- روی دامنهٔ اصلی، صفحهٔ نخست، `/robots.txt`، `/sitemap.xml`، `/llms.txt`، `/preview.webp` و `/favicon.svg` باید ۲۰۰ بدهند. `www` و `/index.html` باید با ۳۰۱ به آدرس اصلی بروند و پارامترها را حفظ کنند.
- با `curl -I 'https://markdown-viewer.ir/?url=test.md'` هدر `X-Robots-Tag: noindex, nofollow` را بررسی کنید. صفحهٔ اصلی بدون پارامتر نباید این هدر را داشته باشد. اگر CDN دارید، کش این دو آدرس را جدا نگه دارید. این تنظیم برای کنترل ایندکس است و لینک خصوصی را محافظت نمی‌کند.
- در [Google Search Console](https://search.google.com/search-console/) مالکیت دامنه را تأیید کنید، `https://markdown-viewer.ir/sitemap.xml` را ثبت کنید و در URL Inspection صفحهٔ اصلی را با Test Live URL بررسی کنید. در صورت نیاز Request Indexing را بزنید.
- آدرس سایت را در بخش Website مخزن GitHub ثبت کنید. اگر ظاهر برنامه تغییر کرد، تصویر `public/preview.webp` را هم به‌روز کنید.
