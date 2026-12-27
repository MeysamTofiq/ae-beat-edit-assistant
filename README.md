# AE Beat Edit Assistant

### دستیار تدوین با ضرب‌آهنگ برای افتر افکت | Beat-based editing assistant for After Effects

**موزیک را به مارکر، مارکرها را به کامپوزیشن و عکس‌ها و ویدئوها را به یک سکانس مرتب تبدیل کنید.**

**Turn music into markers, markers into compositions, and imported photos and videos into an arranged sequence.**

یک پنل ExtendScript / ScriptUI با رابط فارسی برای **Adobe After Effects**. نام پنل داخل برنامه **Beat Marker & Comp Splitter** و نسخه درج‌شده در سورس **۱.۳** است.

A Persian-language ExtendScript / ScriptUI panel for **Adobe After Effects**. Its in-app window is named **Beat Marker & Comp Splitter**; the source identifies itself as **version 1.3**.

[اسکریپت اصلی | Script](BeatMarkerCompSplitter.jsx) · [نسخه‌های انتشار | Releases](https://github.com/MeysamTofiq/ae-beat-edit-assistant/releases) · [English guide](#english-guide)

## نمای برنامه | Interface preview

<p align="center">
  <img src="docs/screenshots/preview.png" width="420" alt="پیش‌نمایش پنل مارکرگذاری و ساخت کامپوزیشن در افتر افکت | Beat marker and composition controls">
</p>

کنترل‌های ScriptUI از روی کد پنل با مقادیر پیش‌فرض در یک نمایشگر محلی ترسیم شده‌اند. ظاهر پنل در After Effects ممکن است متفاوت باشد.

Preview rendered from the ScriptUI controls with their default values, outside After Effects. The native panel may look different.

## معرفی فارسی

این ابزار برای سریع‌تر کردن چیدمان اولیه تدوین روی موزیک ساخته شده است: صدای لایه انتخاب‌شده را تحلیل می‌کند، روی ضربه‌های تشخیص‌داده‌شده مارکر می‌گذارد، فاصله بین مارکرها را به کامپوزیشن‌های جدا تبدیل می‌کند و رسانه‌های واردشده را داخل آن‌ها قرار می‌دهد. انتخاب نهایی برش‌ها و بازبینی تدوین با تدوینگر است.

### امکانات

- **مارکرگذاری بر اساس دامنه صدا:** استفاده از دستور داخلی `Convert Audio to Keyframes` و تشخیص قله‌های دامنه.
- **حساسیت قابل تنظیم:** آستانه، حداقل فاصله مارکرها بر حسب فریم و میانگین‌گیری اختیاری.
- **استفاده از مارکرهای موجود:** اگر لایه از قبل Layer Marker داشته باشد، می‌توانید مرحله تحلیل صدا را رد کنید.
- **ساخت کامپوزیشن بین مارکرها:** ابعاد، نسبت پیکسل و نرخ فریم از کامپ مادر گرفته می‌شود؛ هر قطعه در زمان متناظر به تایم‌لاین مادر اضافه می‌شود.
- **جای‌گذاری شماره‌ای:** مرتب‌سازی شماره ابتدای نام عکس‌ها و ویدئوها، با پشتیبانی از زیرشماره‌هایی مانند `02-01`.
- **چیدمان بر اساس زمان، نام یا تصادفی:** در بخش چهارم، پوشه انتخاب‌شده و تمام زیرپوشه‌هایش بررسی می‌شوند.
- **مرتب‌سازی طبیعی نام‌ها:** اعداد انگلیسی، فارسی و عربی و قواعدی برای مرتب‌سازی حروف فارسی در کد در نظر گرفته شده‌اند.
- **انتخاب صریح کامپ مادر:** کنترل اینکه کدام سکانس برای جای‌گذاری رسانه‌ها استفاده شود.
- **پنل قابل داک و راهنمای داخلی:** اجرای شناور یا نصب در ScriptUI Panels؛ عملیات اصلی در گروه‌های Undo قرار دارند.

### نصب و اجرا

این ابزار داخل خود افتر افکت اجرا می‌شود و به Node.js، پایتون یا نصب پکیج نیاز ندارد.

**اجرای سریع:** فایل `BeatMarkerCompSplitter.jsx` را از این مخزن یا بخش Releases دریافت کنید. در افتر افکت از مسیر **File → Scripts → Run Script File…** آن را اجرا کنید.

**نصب به‌صورت پنل:** همان فایل را در پوشه `Scripts/ScriptUI Panels/` محل نصب افتر افکت کپی کنید. برنامه را دوباره باز کنید و از منوی **Window** اسکریپت را باز کنید؛ سپس پنل را در فضای کار خود داک کنید. کپی در محل نصب ممکن است به دسترسی مدیر سیستم نیاز داشته باشد.

### روش استفاده

1. موزیک و عکس‌ها یا ویدئوها را وارد پروژه کنید. برای شروع، موزیک را در یک کامپ مادر و ترجیحاً از زمان صفر قرار دهید.
2. کامپ مادر را فعال و لایه موزیک یا ویدئوی دارای صدا را در Timeline انتخاب کنید.
3. در بخش **«۱) آنالیز موزیک و مارکرگذاری»** تنظیمات را مشخص کنید و **«آنالیز و مارکرگذاری»** را بزنید. مارکرها را بازبینی کنید؛ اگر لایه از قبل مارکر دارد، این مرحله لازم نیست.
4. لایه مارکردار را انتخاب کنید و در بخش دوم **«ساخت کامپوزیشن‌ها»** را بزنید. حداقل دو مارکر لازم است.
5. در بخش سوم، کامپ مادر را از فهرست انتخاب کنید. اگر در فهرست نیست، **«به‌روز»** را بزنید.
6. پوشه رسانه‌های واردشده را در پنل **Project** انتخاب کنید؛ منظور پوشه داخل پروژه افتر افکت است، نه یک پوشه روی دیسک.
7. حالت جای‌گذاری دلخواه را از جدول زیر انتخاب و نتیجه را بازبینی کنید.

### تنظیم حساسیت

| تنظیم | مقدار پیش‌فرض | اثر |
| --- | --- | --- |
| Threshold | `25`، با کنترل رابط از `0` تا `100` | مقدار کمتر، قله‌های ضعیف‌تر را هم می‌پذیرد؛ مقدار بیشتر، ضربه‌های قوی‌تر را نگه می‌دارد. |
| حداقل فاصله مارکرها | `6` فریم | حداقل فاصله زمانی بین دو مارکر جدید؛ مقدار بیشتر، مارکرهای نزدیک را کمتر می‌کند. |
| Smoothing | `0` | صفر یعنی خاموش؛ مقدار مثبت، دامنه را با نمونه‌های اطراف میانگین می‌گیرد. |

اگر مارکرها کم هستند، ابتدا Threshold را پایین بیاورید. اگر بیش از حد متراکم هستند، Threshold یا حداقل فاصله را افزایش دهید. نتیجه به جنس و بلندی صدای موزیک وابسته است؛ این روش تشخیص قله دامنه است و تخمین BPM یا تحلیل ساختار موسیقی انجام نمی‌دهد.

### حالت‌های جای‌گذاری

| دکمه | انتخاب و ترتیب فایل‌ها | ترتیب کامپوزیشن‌ها | زیرپوشه‌ها |
| --- | --- | --- | --- |
| بخش ۳: قرار دادن فایل‌ها در کامپوزیشن‌ها | فقط فایل‌های شماره‌دار، به ترتیب عدد و زیرشماره | شماره موجود در نام کامپ‌ها | خیر |
| بخش ۴: چیدمان بر اساس زمان شروع | ابتدا فقط فایل‌های شماره‌دار؛ اگر هیچ‌کدام شماره نداشتند، همه فایل‌ها با ترتیب طبیعی نام | زمان شروع لایه در کامپ مادر | بله |
| بخش ۴: چیدمان به ترتیب اسم | همه عکس‌ها و ویدئوها با ترتیب طبیعی نام، مانند `clip2` قبل از `clip10` | زمان شروع لایه در کامپ مادر | بله |
| بخش ۴: چیدمان تصادفی ویدئوها | همه عکس‌ها و ویدئوها با ترتیب تصادفی | زمان شروع لایه در کامپ مادر | بله |

نمونه نام برای حالت شماره‌ای: `01-intro.jpg`، `02-detail.mp4`، `02-01-extra.jpg` و `03-outro.mp4`. فایل اول به کامپ اول و فایل دوم به کامپ دوم می‌رود؛ تطبیق بر اساس **ترتیب** است و برابر بودن دقیق شماره فایل و کامپ لازم نیست.

### رفتارهایی که باید بدانید

- بین `N` مارکر با فاصله مثبت، `N−1` کامپ ساخته می‌شود؛ قبل از اولین و بعد از آخرین مارکر خودکار پوشش داده نمی‌شود.
- هر کامپ ساخته‌شده، منبع لایه مارکردار را هم داخل خود دارد. لایه اصلی در کامپ مادر باقی می‌ماند؛ پخش هم‌زمان صدا و، اگر منبع ویدئویی است، ترتیب نمایش لایه‌ها را بررسی کنید.
- زمان‌بندی صدا از زمان مارکرها محاسبه می‌شود. همگامی لایه‌های جابه‌جاشده، Time Stretch و Time Remap در این انتشار بررسی نشده است؛ با لایه صوتی ساده از زمان صفر شروع کنید.
- رسانه در ابتدای هر کامپ و بالای لایه‌های موجود اضافه می‌شود؛ تغییر خودکار اندازه، Fill/Fit، لوپ یا هماهنگ‌کردن طول کلیپ انجام نمی‌شود.
- تعداد جای‌گذاری‌ها برابر تعداد کمترِ فایل‌ها و کامپ‌هاست؛ اختلاف تعداد با پیام اعلام می‌شود. کلیپ کوتاه ممکن است تمام مدت کامپ را نپوشاند.
- اجرای دوباره جای‌گذاری، لایه‌های جدید اضافه می‌کند؛ اجرای دوباره ساخت کامپ نیز کامپ‌های تازه می‌سازد. پاک‌سازی خودکار اجرای قبلی وجود ندارد.
- آستانه فاصله مارکرها برای همان اجرای تحلیل اعمال می‌شود؛ مارکرهای قبلی خودکار پاک نمی‌شوند.
- این نسخه از روی سورس بررسی شده است؛ اجرای پنل و سازگاری نسخه‌ها و زبان‌های مختلف افتر افکت در این انتشار آزمایش نشده‌اند. تحلیل صدا، نام انگلیسی دستور `Convert Audio to Keyframes` را جست‌وجو می‌کند.

## English guide

### Overview

AE Beat Edit Assistant speeds up the first assembly of a music-driven edit. It analyzes the selected audio-capable layer, places amplitude-based beat markers, creates compositions between consecutive markers, and distributes imported photos or videos across those compositions.

The script is supplied unchanged from the original project, under a shorter distribution filename. Its interface and help messages are primarily Persian. It runs inside After Effects and requires no Node.js, Python, package manager or external service.

### Features

- Audio-amplitude peak detection through After Effects' `Convert Audio to Keyframes` command.
- Adjustable threshold, minimum marker spacing in frames, and optional smoothing.
- Support for existing layer markers without running audio analysis again.
- Interval compositions matching the parent composition's dimensions, pixel aspect ratio and frame rate, placed back into its timeline.
- Numbered asset placement, including subnumbers such as `02-01`.
- Timeline-order, natural-name and shuffled placement modes, with recursive Project-folder collection in section 4.
- Sorting helpers for Latin, Persian and Arabic digits, plus Persian character ordering.
- Explicit parent-composition selection, a dockable ScriptUI panel, built-in help and grouped Undo operations.

### Installation

**Run once:** download `BeatMarkerCompSplitter.jsx` from this repository or Releases, then choose **File → Scripts → Run Script File…** in After Effects.

**Dockable panel:** copy the file into the installation's `Scripts/ScriptUI Panels/` folder, restart After Effects, and open the script from **Window**. Dock it in your workspace if desired. Writing into the installation folder may require administrator permissions.

### Workflow

1. Import your music and visual assets. Start with a simple audio layer at time zero in a parent composition.
2. Activate that composition and select its audio-capable layer in the Timeline.
3. In section 1, set the detection controls and click **«آنالیز و مارکرگذاری»** to analyze and add markers. Review the markers. Skip this step when using existing layer markers.
4. Select the marked layer and click **«ساخت کامپوزیشن‌ها»** in section 2. At least two markers are required.
5. Choose the parent composition in section 3's dropdown; **«به‌روز»** refreshes the list.
6. Select the imported-media folder in the **Project panel**, then choose a placement mode. This is an After Effects project folder, not a filesystem folder.
7. Review the resulting sequence, framing, clip lengths and audio playback.

### Detection controls

| Control | Default | Meaning |
| --- | --- | --- |
| Threshold | `25`; UI range `0–100` | Lower values admit weaker peaks; higher values keep stronger peaks. |
| Minimum marker spacing | `6` frames | Minimum distance between markers created in the current analysis pass. |
| Smoothing | `0` | Off at zero; positive values average neighboring amplitude samples. |

The detector finds local amplitude peaks. It does not estimate BPM or identify musical structure. Tune the controls for each track.

### Placement modes

| Action | Asset selection and order | Destination order | Recursive folders |
| --- | --- | --- | --- |
| Section 3: numbered placement | Number-prefixed names, sorted by number and subnumber | Number in composition name | No |
| Section 4: start-time placement | Numbered assets first; falls back to all assets in natural-name order only when none are numbered | Layer start time in parent | Yes |
| Section 4: name placement | All photos and videos in natural-name order, e.g. `clip2` before `clip10` | Layer start time in parent | Yes |
| Section 4: random placement | All photos and videos, shuffled | Layer start time in parent | Yes |

Numbered placement pairs by sorted position, not exact number equality. For example, `01-intro.jpg`, `02-detail.mp4`, `02-01-extra.jpg`, `03-outro.mp4` go to the first four eligible compositions in order.

### Behavior and compatibility notes

- `N` markers with positive intervals produce `N−1` compositions. Material before the first or after the last marker is not included automatically.
- Each interval composition receives the marked layer's source. The original layer stays in the parent. Check for doubled audio and, with a video source, unintended layer coverage.
- Audio alignment uses marker times directly. Shifted layers, time stretching and time remapping have not been validated in this publication; start with a simple audio layer at time zero.
- Assets are inserted at time zero, above existing layers. Automatic resizing, fit/fill, looping and clip-duration matching are not implemented.
- Placement stops at the smaller of the asset and composition counts. Short clips may not cover a whole composition.
- Repeating placement adds layers; repeating splitting creates more compositions. Previous results are not automatically cleared. Existing markers are not automatically cleared either.
- This publication has been reviewed from source. After Effects runtime behavior, version compatibility and localized application menus have not been tested here. Audio analysis looks up the English menu-command name `Convert Audio to Keyframes`.

## License | مجوز

[MIT](LICENSE) — Copyright © 2026 Meysam Tofiq. Adobe After Effects is a product of Adobe; this is an independent script.
