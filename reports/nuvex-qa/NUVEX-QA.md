# گزارش QA و به‌روزرسانی NUVEX HSE

**تاریخ:** ۵ دسامبر ۲۰۲۶  
**نشانی سایت:** [taleghani-hse-kit.pages.dev](https://taleghani-hse-kit.pages.dev/)

## نتیجهٔ آزمون

تمام ۱۰ صفحهٔ عمومی، شامل صفحهٔ قیمت‌ها در حالت فقط‌خواندنی، در عرض‌های ۳۹۰ و ۱۴۴۰ پیکسل بررسی شدند؛ در مجموع ۲۰ حالت و ۲۰ تصویر تمام‌صفحه ثبت شد. همهٔ پاسخ‌ها HTTP 200 بودند. هیچ سرریز افقی، تصویر ارجاع‌شدهٔ خراب، خطای کنسول یا خطای صفحه، درخواست ناموفق یا پاسخ HTTP خطادار ثبت نشد. پیش از گرفتن تصاویر، صفحه‌ها پیمایش شدند تا محتوای وابسته به اسکرول و تصاویر دیربارگذاری‌شونده نیز ظاهر شوند.

در کد lightbox موجود، صفحه‌های تجهیزات و تماس یک عنصر تصویرِ خالی با `src` تهی دارند. چون این placeholder منبع تصویر ندارد و هیچ درخواست شبکه‌ای ایجاد نکرد، در شمارش تصاویر خراب لحاظ نشد؛ درخواست‌های ناموفق شبکه همچنان صفر بودند.

تعامل‌های صدا آزموده شدند: کنترل دایره‌ای ۳۲ پیکسلی، volume برابر ۰٫۳۵، loop، برچسب‌های دسترس‌پذیر پخش/توقف، ثبت وضعیت در `localStorage`، حرکت اکولایزر فقط هنگام پخش، و توقف پخش پس از تازه‌سازی. تب‌های بازخورد، سوییچ تصویر/ویدیو، کلیک ریل تجهیزات تا محصول متناظر، و خاموش‌شدن حرکت افق در حالت `prefers-reduced-motion` نیز با موفقیت آزموده شدند. [نتایج خام QA](results.json)

`pricing.html` در این کار تغییر نکرد و فقط از نظر پاسخ، بارگذاری تصاویر و سرریز بررسی شد. مطابق قاعدهٔ ثابت پروژه، کنترل صدای تازه نیز به این فایل اضافه نشد. `app.js` و شناسه‌های محافظت‌شدهٔ `leadForm`، `membershipForm`، `chatForm`، `chatMessages`، `clearChat`، `filters` و `productGrid` حفظ شدند.

## تصاویر QA

هر پیوند، تصویر تمام‌صفحهٔ همان صفحه در اندازهٔ یادشده را باز می‌کند.

- خانه: [۳۹۰ پیکسل](screenshots/index-390.jpg) · [۱۴۴۰ پیکسل](screenshots/index-1440.jpg)
- دربارهٔ ما: [۳۹۰ پیکسل](screenshots/about-390.jpg) · [۱۴۴۰ پیکسل](screenshots/about-1440.jpg)
- خدمات: [۳۹۰ پیکسل](screenshots/services-390.jpg) · [۱۴۴۰ پیکسل](screenshots/services-1440.jpg)
- راهکار دیجیتال: [۳۹۰ پیکسل](screenshots/digital-390.jpg) · [۱۴۴۰ پیکسل](screenshots/digital-1440.jpg)
- تجهیزات ایمنی: [۳۹۰ پیکسل](screenshots/products-390.jpg) · [۱۴۴۰ پیکسل](screenshots/products-1440.jpg)
- تماس: [۳۹۰ پیکسل](screenshots/contact-390.jpg) · [۱۴۴۰ پیکسل](screenshots/contact-1440.jpg)
- آموزش: [۳۹۰ پیکسل](screenshots/academy-390.jpg) · [۱۴۴۰ پیکسل](screenshots/academy-1440.jpg)
- مطالب روز: [۳۹۰ پیکسل](screenshots/news-390.jpg) · [۱۴۴۰ پیکسل](screenshots/news-1440.jpg)
- پروژه‌ها: [۳۹۰ پیکسل](screenshots/projects-390.jpg) · [۱۴۴۰ پیکسل](screenshots/projects-1440.jpg)
- قیمت‌ها، فقط‌خواندنی: [۳۹۰ پیکسل](screenshots/pricing-390.jpg) · [۱۴۴۰ پیکسل](screenshots/pricing-1440.jpg)

## تصاویر WebP

۱۲ فایل WebP در `images/gen/` آماده‌اند و اندازهٔ هرکدام کمتر از ۲۵۰ کیلوبایت است: `hero-team.webp` (۱۷۵٫۳)، `hse-meeting.webp` (۱۸۴٫۵)، `height-work.webp` (۱۴۴٫۵)، `inspection.webp` (۱۲۸٫۱)، `ppe-flatlay.webp` (۱۶۴٫۷)، `fire-training.webp` (۲۴۰٫۹)، `first-aid.webp` (۱۰۹٫۷)، `app-phone.webp` (۱۵۱٫۳)، `office-dashboard.webp` (۶۹٫۸)، `camp.webp` (۱۶۸٫۲)، `factory.webp` (۲۱۷٫۶) و `portrait-hse.webp` (۴۰٫۴ کیلوبایت).

دو مورد آخر تصویر تولیدشدهٔ تازه نیستند و برای شفافیت به‌عنوان fallback نگه داشته شده‌اند: `factory.webp` از تصویر موجودِ کارگاه ساختمانی ساخته شده و نمای کارخانه نیست؛ `portrait-hse.webp` برشی از عکس موجود با کلاه زرد است، نه کلاه سفید. متن جایگزین و کاربردهای سایت نیز با همین محدودیت‌ها هم‌خوان شده‌اند.

## طراحی و مراجع

چیدمان و رفتارهای تازه با HTML، CSS و JavaScript خالص ساخته شدند و از ده مرجع دیداری 21st.dev فقط برای الهام در چیدمان و حرکت استفاده شد؛ لوگو، نام برند یا متن مرجع کپی نشد. [1] [2] [3] [4] [5] [6] [7] [8] [9] [10]

## صفحات زنده

- [خانه](https://taleghani-hse-kit.pages.dev/)
- [دربارهٔ ما](https://taleghani-hse-kit.pages.dev/about.html)
- [خدمات](https://taleghani-hse-kit.pages.dev/services.html)
- [راهکار دیجیتال](https://taleghani-hse-kit.pages.dev/digital.html)
- [تجهیزات](https://taleghani-hse-kit.pages.dev/products.html)
- [تماس](https://taleghani-hse-kit.pages.dev/contact.html)
- [آموزش](https://taleghani-hse-kit.pages.dev/academy.html)
- [مطالب روز](https://taleghani-hse-kit.pages.dev/news.html)
- [پروژه‌ها](https://taleghani-hse-kit.pages.dev/projects.html)
- [قیمت‌ها](https://taleghani-hse-kit.pages.dev/pricing.html)

## مراجع

[1]: https://21st.dev/community/components/s/hero?preview=%2F%40ahammed.bashar9%2Fcomponents%2Fglow-horizon "Glow Horizon"
[2]: https://21st.dev/community/components/s/hero?preview=%2F%40felipemenezes098%2Fcomponents%2Fhero-10 "Hero-10"
[3]: https://21st.dev/community/components/s/hero?preview=%2F%40clevision%2Fcomponents%2Fhenry "Henry"
[4]: https://21st.dev/community/components/s/hero?preview=%2F%40ravikatiyar162%2Fcomponents%2Fhero-section-9 "Hero Section 9"
[5]: https://21st.dev/community/components/s/hero?preview=%2F%40arunachalam%2Fcomponents%2Fscroll-expansion-hero "Scroll Expansion Hero"
[6]: https://21st.dev/community/components/s/hero?qt=3d-hero%2Canimated-hero%2Canimated-hero-section%2Cdark-hero-section%2Chero%2Chero-background%2Chero-section&qs=downloads&qc=marketing&preview=%2F%40ravikatiyar162%2Fcomponents%2Fanimated-shader-hero "Animated Shader Hero"
[7]: https://21st.dev/community/components/s/hero?preview=%2F%40yura%2Fcomponents%2Fblackhole-hero-section "Blackhole Hero"
[8]: https://21st.dev/community/components/s/hero?preview=%2F%40dhxwhy%2Fcomponents%2Fskate-deck-rail "Skate Deck Rail"
[9]: https://21st.dev/community/components/s/hero?qt=3d-hero%2Canimated-hero%2Canimated-hero-section%2Cdark-hero-section%2Chero%2Chero-background%2Chero-section&qs=downloads&qc=marketing&preview=%2F%40dillionverma%2Fcomponents%2Fmarquee "Marquee"
[10]: https://21st.dev/community/components/s/hero?qt=3d-hero%2Canimated-hero%2Canimated-hero-section%2Cdark-hero-section%2Chero%2Chero-background%2Chero-section&qc=marketing&preview=%2F%40youcefbnm%2Fcomponents%2Fcta-section-with-gallery "CTA Section With Gallery"
