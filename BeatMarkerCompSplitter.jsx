/*
    Beat Marker & Composition Splitter for Adobe After Effects
    ------------------------------------------------------------
    یک پنل واحد شامل چهار بخش:

    بخش ۱) آنالیز موزیک / تشخیص ضرب‌آهنگ (Beat Detection)
        - لایه صوتی یا ویدئویی دارای صدا را می‌گیرد (باید توسط کاربر انتخاب شود).
        - با استفاده از Convert Audio to Keyframes، دامنه صدا را استخراج می‌کند.
        - بر اساس آستانه (Threshold) قابل تنظیم، مارکر روی لایه می‌گذارد.
        - حداقل فاصله بین مارکرها قابل تنظیم است تا از ایجاد مارکرهای
          چسبیده به هم در صداهای پیوسته جلوگیری شود.

    بخش ۲) ساخت Composition بین هر دو مارکر متوالی
        - روی لایه‌ای که مارکر دارد کار می‌کند (چه با این اسکریپت ساخته شده
          باشند، چه از قبل در Adobe Audition یا هر ابزار دیگری روی فایل
          گذاشته شده و به عنوان Layer Marker در افترافکت ظاهر شده باشند –
          هر دو حالت از نگاه افترافکت دقیقاً یک نوع Marker Property هستند
          و این بخش هر دو را بدون نیاز به تشخیص جداگانه می‌خواند).
        - بین هر دو مارکر متوالی یک Composition جدید با مشخصات کامپوزیشن
          اصلی می‌سازد و قطعه متناظر موزیک را داخل آن قرار می‌دهد.
        - سپس همان Composition را به عنوان لایه، دقیقاً سر زمان مارکر
          شروعش، داخل خود کامپوزیشن اصلی هم اضافه می‌کند (پشت سر هم).
        - لایه اصلی (که مارکرها رویش هستند) دست‌نخورده باقی می‌ماند.

    بخش ۳) قرار دادن عکس/فیلم‌های شماره‌دار داخل کامپوزیشن‌های مرتبط
        - فایل‌ها و کامپوزیشن‌ها بر اساس ترتیب عدد ابتدای نامشان جفت می‌شوند.
        - کامپوزیشن‌های داخل «کامپ مادر» انتخاب‌شده بررسی می‌شوند، نه کل پروژه؛
          بنابراین چند آهنگ/چند سری کامپوزیشن در یک پروژه با هم تداخل ندارند.

    بخش ۴) چیدمان فایل‌ها — سه حالت جدید
        - زمان شروع: ترتیب کامپوزیشن‌ها از زمان شروع لایه‌شان در تایم‌لاین
          درمی‌آید (زودترین شروع = اول)؛ نام کامپوزیشن لازم نیست شماره داشته باشد.
        - ترتیب اسم: همه ویدئوهای پوشه انتخاب‌شده و «تمام زیرپوشه‌هایش»
          (حتی بدون شماره در نام) به ترتیب طبیعی اسم (عدد یا حروف) چیده می‌شوند.
        - تصادفی: همه ویدئوهای پوشه و زیرپوشه‌ها با ترتیب کاملاً تصادفی چیده می‌شوند.

    نصب:
        این فایل را داخل پوشه زیر کپی کنید تا به صورت پنل شناور (Dockable)
        از منوی Window در افترافکت در دسترس باشد:
        Adobe After Effects/Scripts/ScriptUI Panels/

        بعد از کپی، افترافکت را دوباره باز کنید و از منوی Window نام فایل
        را انتخاب کنید تا پنل باز/داک شود.

        همچنین می‌توانید بدون نصب، از File > Scripts > Run Script File...
        همین فایل را اجرا کنید (در این حالت به صورت پنجره شناور مستقل باز می‌شود).
*/

(function (thisObj) {

    // ================================================================
    //  تنظیمات پیش‌فرض
    // ================================================================

    var DEFAULTS = {
        threshold: 25,          // آستانه حساسیت (۰ تا ۱۰۰)
        minSpacingFrames: 6,    // حداقل فاصله بین دو مارکر متوالی (فریم)
        smoothing: 0            // میانگین‌گیری ساده روی کی‌فریم‌های دامنه (۰ = خاموش)
    };

    // ================================================================
    //  ابزارهای گرافیکی — دکمه با گوشه گرد
    // ================================================================

    // رنگ‌ها (پنل‌های تیره و هماهنگ با ظاهر افترافکت)
    var COLORS = {
        panelBg:      [0.180, 0.180, 0.180, 1],
        sectionBg:    [0.212, 0.212, 0.212, 1],
        border:       [0.09, 0.09, 0.09, 1],
        text:         [0.85, 0.85, 0.85, 1],
        textDim:      [0.62, 0.62, 0.62, 1],
        accent:       [0.271, 0.541, 0.827, 1],   // آبی روشن
        accentHover:  [0.337, 0.612, 0.898, 1],
        accentPress:  [0.212, 0.451, 0.729, 1],
        secondary:    [0.32, 0.32, 0.32, 1],
        secondaryHov: [0.38, 0.38, 0.38, 1],
        secondaryPrs: [0.26, 0.26, 0.26, 1],
        white:        [1, 1, 1, 1]
    };

    function rgbBrush(g, rgba) {
        return g.newBrush(g.BrushType.SOLID_COLOR, rgba);
    }

    function rgbPen(g, rgba, width) {
        return g.newPen(g.PenType.SOLID_COLOR, rgba, width || 1);
    }

    // ساخت فونت با اندازه دلخواه (در صورت پشتیبانی نشدن، null برمی‌گرداند)
    function makeUIFont(size, bold) {
        try {
            return ScriptUIGraphics.newFont(
                "dialog",
                bold ? ScriptUIGraphics.FontStyle.BOLD : ScriptUIGraphics.FontStyle.REGULAR,
                size
            );
        } catch (e) {
            try {
                return ScriptUI.newFont("dialog", bold ? ScriptUI.FontStyle.BOLD : ScriptUI.FontStyle.REGULAR, size);
            } catch (e2) {
                return null;
            }
        }
    }

    // مستطیل گوشه‌گرد را رسم می‌کند (با برش چندضلعی در گوشه‌ها – فقط moveTo/lineTo/closePath
    // که در تمام نسخه‌های ScriptUI به‌طور مطمئن پشتیبانی می‌شوند؛ از arcTo استفاده نمی‌شود
    // چون امضای آن بین نسخه‌ها متفاوت است و می‌تواند بی‌صدا شکست بخورد).
    function drawRoundRect(g, x, y, w, h, r, fillColor, strokeColor, strokeWidth) {

        r = Math.min(r, w / 2, h / 2);
        if (r < 0) r = 0;

        try {
            var k = r * 0.55; // برای نرم‌تر شدن گوشه با چند نقطه به‌جای یک برش تیز

            var pts = [
                [x + r, y],
                [x + w - r, y],
                [x + w - r + k, y + (r - k)],
                [x + w, y + r],
                [x + w, y + h - r],
                [x + w - (r - k), y + h - r + k],
                [x + w - r, y + h],
                [x + r, y + h],
                [x + (r - k), y + h - r + k],
                [x, y + h - r],
                [x, y + r],
                [x + (r - k), y + (r - k)]
            ];

            if (fillColor) {
                g.newPath();
                g.moveTo(pts[0][0], pts[0][1]);
                for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
                g.closePath();
                g.fillPath(rgbBrush(g, fillColor));
            }
            if (strokeColor) {
                g.newPath();
                g.moveTo(pts[0][0], pts[0][1]);
                for (var j = 1; j < pts.length; j++) g.lineTo(pts[j][0], pts[j][1]);
                g.closePath();
                g.strokePath(rgbPen(g, strokeColor, strokeWidth || 1));
            }
        } catch (e) {
            // شکست کامل در رسم گوشه‌گرد: حداقل یک مستطیل ساده رسم می‌کنیم
            // تا دکمه هرگز نامرئی نشود.
            try {
                if (fillColor) {
                    g.rectPath(x, y, w, h);
                    g.fillPath(rgbBrush(g, fillColor));
                }
            } catch (e2) {}
        }
    }

    // یک دکمه گوشه‌گرد سفارشی می‌سازد (onDraw سفارشی + رفتار hover/press)
    function makeRoundButton(parent, label, opts) {

        opts = opts || {};
        var isPrimary = !!opts.primary;
        var w = opts.width || 180;
        var h = opts.height || 32;
        var radius = opts.radius || 7;

        var btn = parent.add("button", undefined, label, { name: "rb_" + label.replace(/\s+/g, "_") });
        btn.preferredSize = [w, h];
        btn.state = "idle"; // idle | hover | press
        btn.text = label;
        if (opts.helpTip) btn.helpTip = opts.helpTip;

        btn.onDraw = function () {
            var g = this.graphics;
            var b = this.bounds; // {left, top, right, bottom} نسبت به خودش، معمولاً 0,0,w,h
            var bw = b.right - b.left;
            var bh = b.bottom - b.top;

            var fill, textColor;

            if (isPrimary) {
                fill = (this.state === "press") ? COLORS.accentPress :
                       (this.state === "hover") ? COLORS.accentHover : COLORS.accent;
                textColor = COLORS.white;
            } else {
                fill = (this.state === "press") ? COLORS.secondaryPrs :
                       (this.state === "hover") ? COLORS.secondaryHov : COLORS.secondary;
                textColor = COLORS.text;
            }

            try { drawRoundRect(g, 0, 0, bw, bh, radius, fill, COLORS.border, 1); } catch (eBg) {}

            // نوشته روی دکمه:
            // نکته مهم: drawString به یک Pen نیاز دارد، نه Brush. قبلاً به‌جای Pen
            // یک Brush پاس داده می‌شد و همین باعث می‌شد متن دکمه‌ها اصلاً دیده نشود.
            try {
                var fontSize = opts.fontSize || 12;
                var font = makeUIFont(fontSize, opts.bold);
                if (!font) font = g.font;

                var textSize = null;
                try { textSize = g.measureString(label, font); } catch (eMs) { textSize = null; }
                // اگر متن از عرض دکمه بزرگ‌تر بود، فونت را کمی کوچک‌تر می‌کنیم
                while (textSize && textSize.width > bw - 14 && fontSize > 9) {
                    fontSize--;
                    font = makeUIFont(fontSize, opts.bold);
                    if (!font) font = g.font;
                    try { textSize = g.measureString(label, font); } catch (eMs2) { textSize = null; }
                }
                if (!textSize || !isFinite(textSize.width)) {
                    textSize = { width: label.length * fontSize * 0.55, height: fontSize + 3 };
                }

                var textPen = rgbPen(g, textColor, 1);
                var tx = Math.max(3, (bw - textSize.width) / 2);
                var ty = Math.max(1, (bh - textSize.height) / 2);
                g.drawString(label, textPen, tx, ty, font);
            } catch (eText) {}
        };

        btn.addEventListener("mouseover", function () { this.state = "hover"; try { this.notify("onDraw"); } catch (e) {} });
        btn.addEventListener("mouseout", function () { this.state = "idle"; try { this.notify("onDraw"); } catch (e) {} });
        btn.addEventListener("mousedown", function () { this.state = "press"; try { this.notify("onDraw"); } catch (e) {} });
        btn.addEventListener("mouseup", function () { this.state = "hover"; try { this.notify("onDraw"); } catch (e) {} });

        return btn;
    }

    // یک پنل بخش با عنوان + دکمه راهنمای گرد «؟» (کلیک = نمایش توضیح کامل)
    function makeSectionHeader(parent, titleText, helpText) {
        var g = parent.add("group");
        g.orientation = "row";
        g.alignment = ["fill", "top"];
        g.alignChildren = ["left", "center"];

        var t = g.add("statictext", undefined, titleText);
        t.alignment = ["fill", "center"];
        try {
            var headerFont = makeUIFont(13, true);
            if (headerFont) t.graphics.font = headerFont;
        } catch (e) {}

        if (helpText) {
            var helpBtn = g.add("button", undefined, "?", { name: "help_" + titleText.replace(/\s+/g, "_") });
            helpBtn.preferredSize = [22, 22];
            helpBtn.helpTip = helpText;
            helpBtn.onClick = function () { alert(helpText); };
        }

        return g;
    }

    // ================================================================
    //  تشخیص هوشمند کامپوزیشن فعال
    //  (حتی وقتی کاربر برای انتخاب پوشه به پنل Project رفته و
    //   activeItem دیگر کامپوزیشن نیست)
    // ================================================================

    // آخرین کامپوزیشنی که روی آن کار شده، در همین نشست کش می‌شود تا حتی وقتی
    // کاربر پوشه‌ای در Project انتخاب می‌کند (و activeItem عوض می‌شود)، اسکریپت
    // همچنان کامپوزیشن درست (همان که در تایم‌لاین باز بوده) را پیدا کند.
    // به این شکل اگر چند سری کامپوزیشن (چند آهنگ) در پروژه باشد، هر سری
    // مستقل و بر اساس کامپوزیشن فعلیِ کاربر شناسایی می‌شود.
    var lastActiveComp = null;

    function rememberActiveComp(comp) {
        if (comp instanceof CompItem) lastActiveComp = comp;
    }

    function isItemInProject(item) {
        for (var i = 1; i <= app.project.numItems; i++) {
            if (app.project.item(i) === item) return true;
        }
        return false;
    }

    // کامپوزیشنی که لایه‌ای در آن انتخاب شده است (یعنی Timeline آن باز است)
    function findCompWithSelectedLayers() {
        for (var i = 1; i <= app.project.numItems; i++) {
            var item = app.project.item(i);
            if (item instanceof CompItem && item.selectedLayers.length > 0) return item;
        }
        return null;
    }

    // تشخیص کامپوزیشن فعال به این ترتیب:
    //   ۱) اگر activeItem کامپوزیشن است → همان.
    //   ۲) کامپوزیشنی که در پنل Project انتخاب شده است.
    //   ۳) کامپوزیشنی که لایه انتخاب‌شده دارد (تایم‌لاین فعلی کاربر).
    //   ۴) وگرنه آخرین کامپوزیشن کاری (کش) — همان که کاربر قبل از رفتن به
    //      Project panel باز داشته است.
    // اگر هیچ‌کدام پیدا نشود، null برمی‌گرداند تا اسکریپت به‌جای انتخاب
    // کامپوزیشن اشتباه (سری دیگر)، از کاربر بخواهد کامپوزیشن را مشخص کند.
    function getActiveCompSmart() {
        var active = app.project.activeItem;
        if (active instanceof CompItem) {
            rememberActiveComp(active);
            return active;
        }

        var sel = app.project.selection;
        for (var s = 0; s < sel.length; s++) {
            if (sel[s] instanceof CompItem) {
                rememberActiveComp(sel[s]);
                return sel[s];
            }
        }

        var withSelection = findCompWithSelectedLayers();
        if (withSelection) {
            rememberActiveComp(withSelection);
            return withSelection;
        }

        if (lastActiveComp && isItemInProject(lastActiveComp)) return lastActiveComp;

        return null;
    }

    // پیدا کردن یک آیتم پروژه با شناسه (برای لیست انتخاب کامپوزیشن مادر)
    function findProjectItemById(id) {
        for (var i = 1; i <= app.project.numItems; i++) {
            var item = app.project.item(i);
            if (item.id === id) return item;
        }
        return null;
    }

    // ================================================================
    //  بخش ۱: منطق تشخیص ضرب‌آهنگ و مارکرگذاری
    // ================================================================

    function getActiveComp() {
        var comp = app.project.activeItem;
        if (!(comp instanceof CompItem)) {
            alert("ابتدا یک Composition را در پنل Project یا Timeline فعال/انتخاب کنید.");
            return null;
        }
        rememberActiveComp(comp);
        return comp;
    }

    // لایه صوتی/ویدئویی دارای صدا را از انتخاب کاربر می‌گیرد
    function getSelectedAudioCapableLayer(comp) {

        if (comp.selectedLayers.length === 0) {
            alert(
                "هیچ لایه‌ای انتخاب نشده است.\n\n" +
                "لطفاً لایه صوتی یا لایه ویدئویی دارای صدا را در Timeline انتخاب کنید و دوباره تلاش کنید."
            );
            return null;
        }

        var layer = comp.selectedLayers[0];

        if (!layer.hasAudio) {
            alert(
                "لایه انتخاب‌شده («" + layer.name + "») صدا ندارد.\n\n" +
                "لطفاً یک لایه صوتی یا یک لایه ویدئویی دارای صدا انتخاب کنید."
            );
            return null;
        }

        return layer;
    }

    // اجرای Convert Audio to Keyframes روی لایه انتخاب‌شده و برگرداندن نال‌لایه حاصل
    function runConvertAudioToKeyframes(comp, audioLayer) {

        // این کامند روی selectedLayers کار می‌کند، پس مطمئن می‌شویم فقط همین لایه انتخاب است.
        for (var i = 1; i <= comp.numLayers; i++) {
            comp.layer(i).selected = (comp.layer(i).index === audioLayer.index);
        }

        var cmdId = app.findMenuCommandId("Convert Audio to Keyframes");
        if (!cmdId) {
            alert("دستور «Convert Audio to Keyframes» پیدا نشد. نسخه افترافکت را بررسی کنید.");
            return null;
        }

        var numLayersBefore = comp.numLayers;

        app.executeCommand(cmdId);

        // اگر هیچ لایه جدیدی اضافه نشد، یعنی دستور اجرا نشده (مثلاً چون لایه صدای واقعی نداشت)
        if (comp.numLayers <= numLayersBefore) {
            alert(
                "افترافکت لایه جدیدی برای دامنه صدا نساخت.\n\n" +
                "لطفاً مطمئن شوید لایه انتخاب‌شده صدای واقعی و قابل شنیدن دارد."
            );
            return null;
        }

        // این دستور همیشه لایه جدید (Null با افکت Slider) را در بالای استک قرار می‌دهد.
        var nullLayer = comp.layer(1);

        // Convert Audio to Keyframes معمولاً سه Slider Control می‌سازد:
        // Left Channel, Right Channel, Both Channels.
        // برای تشخیص ضرب‌آهنگ، «Both Channels» (میانگین کلی صدا) مناسب‌ترین است.
        // اگر به هر دلیلی پیدا نشد، به اولین Slider Control موجود برمی‌گردیم.
        var sliderEffect = null;
        var fallbackSlider = null;

        for (var e = 1; e <= nullLayer.effect.numProperties; e++) {
            var eff = nullLayer.effect(e);
            if (eff.matchName === "ADBE Slider Control") {
                if (!fallbackSlider) fallbackSlider = eff;
                if (eff.name && eff.name.indexOf("Both") !== -1) {
                    sliderEffect = eff;
                    break;
                }
            }
        }

        if (!sliderEffect) sliderEffect = fallbackSlider;

        if (!sliderEffect) {
            alert(
                "روی لایه‌ای که افترافکت ساخت، افکت Slider Control پیدا نشد.\n\n" +
                "لایه ساخته‌شده: «" + nullLayer.name + "»\n" +
                "این ممکن است به دلیل تفاوت نسخه افترافکت باشد."
            );
            return null;
        }

        return { nullLayer: nullLayer, sliderProperty: sliderEffect.property(1) };
    }

    // مارکر گذاشتن بر اساس آستانه + حداقل فاصله + میانگین‌گیری اختیاری
    function createBeatMarkers(sliderProperty, targetLayer, threshold, minSpacingFrames, comp, smoothing) {

        var fps = comp.frameRate;
        var minSpacingTime = minSpacingFrames / fps;

        var numKeys = sliderProperty.numKeys;
        if (numKeys === 0) {
            return 0;
        }

        // مقادیر خام را می‌خوانیم
        var rawValues = [];
        var rawTimes = [];
        for (var i = 1; i <= numKeys; i++) {
            rawValues.push(sliderProperty.keyValue(i));
            rawTimes.push(sliderProperty.keyTime(i));
        }

        // میانگین‌گیری ساده (اختیاری) برای صاف کردن نویز
        var values = rawValues;
        if (smoothing && smoothing > 0) {
            values = [];
            var half = Math.floor(smoothing);
            for (var v = 0; v < rawValues.length; v++) {
                var sum = 0, count = 0;
                for (var k = -half; k <= half; k++) {
                    var idx = v + k;
                    if (idx >= 0 && idx < rawValues.length) {
                        sum += rawValues[idx];
                        count++;
                    }
                }
                values.push(sum / count);
            }
        }

        var markerProp = targetLayer.property("Marker");
        var lastMarkerTime = -Infinity;
        var created = 0;
        var markerIndex = 1;

        for (var m = 0; m < values.length; m++) {

            if (values[m] < threshold) continue;

            var t = rawTimes[m];

            // فقط قله‌های محلی را در نظر می‌گیریم (مقدار فعلی از همسایه‌ها کمتر نباشد)
            // این کار از ایجاد چند مارکر پشت‌سرهم روی یک ضربه واحد جلوگیری می‌کند.
            var prevVal = (m > 0) ? values[m - 1] : -Infinity;
            var nextVal = (m < values.length - 1) ? values[m + 1] : -Infinity;
            if (values[m] < prevVal || values[m] < nextVal) continue;

            if (t - lastMarkerTime < minSpacingTime) continue;

            var mv = new MarkerValue("Beat " + markerIndex);
            markerProp.setValueAtTime(t, mv);

            lastMarkerTime = t;
            created++;
            markerIndex++;
        }

        return created;
    }

    // حذف نال‌لایه کمکی (Audio Amplitude) بعد از استخراج مارکر، تا تایم‌لاین شلوغ نشود
    function cleanupNullLayer(nullLayer) {
        try {
            nullLayer.remove();
        } catch (e) {}
    }

    function runBeatDetection(uiState) {

        app.beginUndoGroup("Beat Detection - Add Markers");

        try {
            var comp = getActiveComp();
            if (!comp) return;

            var audioLayer = getSelectedAudioCapableLayer(comp);
            if (!audioLayer) return;

            var threshold = uiState.threshold;
            var minSpacing = uiState.minSpacingFrames;
            var smoothing = uiState.smoothing;

            var conversionResult = runConvertAudioToKeyframes(comp, audioLayer);
            if (!conversionResult) return;

            var nullLayer = conversionResult.nullLayer;
            var sliderProp = conversionResult.sliderProperty;

            var count = createBeatMarkers(sliderProp, audioLayer, threshold, minSpacing, comp, smoothing);

            cleanupNullLayer(nullLayer);

            audioLayer.selected = true;

            if (count === 0) {
                alert(
                    "آنالیز انجام شد ولی هیچ مارکری با این تنظیمات ساخته نشد.\n\n" +
                    "آستانه حساسیت را پایین‌تر بیاورید و دوباره امتحان کنید."
                );
            } else {
                alert(
                    "آنالیز موزیک انجام شد.\n\n" +
                    "لایه: " + audioLayer.name + "\n" +
                    "تعداد مارکرهای ایجادشده: " + count + "\n" +
                    "آستانه حساسیت: " + threshold + "\n" +
                    "حداقل فاصله بین مارکرها: " + minSpacing + " فریم"
                );
            }

        } catch (err) {
            alert("خطا در آنالیز موزیک:\n\n" + err.toString() + (err.line ? "\nLine: " + err.line : ""));
        } finally {
            app.endUndoGroup();
        }
    }

    // ================================================================
    //  بخش ۲: ساخت Composition بین هر دو مارکر متوالی
    // ================================================================

    function formatTimeForName(seconds, fps) {
        var totalFrames = Math.round(seconds * fps);
        var frames = totalFrames % Math.round(fps);
        var totalSeconds = Math.floor(totalFrames / fps);
        var sec = totalSeconds % 60;
        var min = Math.floor(totalSeconds / 60);
        return pad(min, 2) + "-" + pad(sec, 2) + "-" + pad(frames, 2);
    }

    function pad(value, length) {
        var str = String(value);
        while (str.length < length) str = "0" + str;
        return str;
    }

    // پیدا کردن لایه دارای مارکر (از انتخاب کاربر، وگرنه کل کامپوزیشن)
    function findMarkerLayer(mainComp) {

        var markerLayer = null;
        var markerProperty = null;

        if (mainComp.selectedLayers.length > 0) {
            for (var s = 0; s < mainComp.selectedLayers.length; s++) {
                var selectedLayer = mainComp.selectedLayers[s];
                var selectedMarker = selectedLayer.property("Marker");
                if (selectedMarker && selectedMarker.numKeys > 0) {
                    markerLayer = selectedLayer;
                    markerProperty = selectedMarker;
                    break;
                }
            }
        }

        if (!markerLayer) {
            for (var i = 1; i <= mainComp.numLayers; i++) {
                var layer = mainComp.layer(i);
                var mp = layer.property("Marker");
                if (mp && mp.numKeys > 0) {
                    markerLayer = layer;
                    markerProperty = mp;
                    break;
                }
            }
        }

        return { layer: markerLayer, property: markerProperty };
    }

    function runCompSplitter() {

        app.beginUndoGroup("Create Comps Between Markers");

        try {

            var mainComp = getActiveCompSmart();
            if (!mainComp) {
                alert("ابتدا کامپوزیشن اصلی را فعال کنید.");
                return;
            }

            var found = findMarkerLayer(mainComp);
            var markerLayer = found.layer;
            var markerProperty = found.property;

            if (!markerLayer) {
                alert(
                    "هیچ Markerای روی لایه‌های این کامپوزیشن پیدا نشد.\n\n" +
                    "مارکرها باید روی خود لایه موزیک/ویدئو باشند (چه با بخش آنالیز همین پنل ساخته شده باشند،\n" +
                    "چه از قبل در Audition یا ابزار دیگری اضافه شده و در افترافکت به‌صورت Layer Marker دیده شوند)."
                );
                return;
            }

            var audioSource = markerLayer.source;
            if (!audioSource || typeof audioSource.duration === "undefined") {
                alert("Source لایه پیدا نشد یا لایه انتخاب‌شده یک فایل صوتی/ویدئویی قابل استفاده نیست.");
                return;
            }

            var markers = [];
            for (var m = 1; m <= markerProperty.numKeys; m++) {
                var t = markerProperty.keyTime(m);
                var mv = markerProperty.keyValue(m);
                markers.push({ time: t, name: (mv && mv.comment) ? mv.comment : ("Marker " + m) });
            }

            if (markers.length < 2) {
                alert("حداقل دو Marker برای ساخت Composition لازم است.");
                return;
            }

            markers.sort(function (a, b) { return a.time - b.time; });

            var created = 0;
            var skipped = 0;
            var compFolder = mainComp.parentFolder;
            var baseName = mainComp.name;

            for (var c = 0; c < markers.length - 1; c++) {

                var startTime = markers[c].time;
                var endTime = markers[c + 1].time;
                var duration = endTime - startTime;

                if (duration <= 0) {
                    skipped++;
                    continue;
                }

                var indexText = ("000" + (c + 1)).slice(-3);
                var compName = baseName + " | " + indexText + " | " +
                    formatTimeForName(startTime, mainComp.frameRate) + " - " +
                    formatTimeForName(endTime, mainComp.frameRate);

                var newComp = app.project.items.addComp(
                    compName, mainComp.width, mainComp.height,
                    mainComp.pixelAspect, duration, mainComp.frameRate
                );
                newComp.parentFolder = compFolder;

                var audioLayer = newComp.layers.add(audioSource);
                audioLayer.startTime = -startTime;
                audioLayer.inPoint = 0;
                audioLayer.outPoint = duration;
                audioLayer.name = markerLayer.name + " | Audio";

                var startMarker = new MarkerValue(markers[c].name || ("Marker " + (c + 1)));
                newComp.markerProperty.setValueAtTime(0, startMarker);

                var compLayer = mainComp.layers.add(newComp);
                compLayer.startTime = startTime;
                compLayer.inPoint = startTime;
                compLayer.outPoint = endTime;
                compLayer.name = compName;
                compLayer.moveAfter(markerLayer);

                created++;
            }

            alert(
                "انجام شد.\n\n" +
                "لایه مارکر: " + markerLayer.name + "\n" +
                "تعداد Markerها: " + markers.length + "\n" +
                "Compositionهای ساخته‌شده و به کامپوزیشن اصلی اضافه‌شده: " + created + "\n" +
                "موارد ردشده: " + skipped
            );

        } catch (err) {
            alert("خطا در اجرای اسکریپت:\n\n" + err.toString() + (err.line ? "\nLine: " + err.line : ""));
        } finally {
            app.endUndoGroup();
        }
    }

    // ================================================================
    //  بخش ۳: قرار دادن عکس/فیلم‌های شماره‌دار داخل کامپوزیشن‌های مرتبط
    // ================================================================

    /*
        منطق تطبیق:
        - نام فایل‌ها با یک عدد شروع می‌شوند (مثل 01-img.jpg) و ممکن است زیرشماره هم داشته
          باشند (مثل 02-01-img.jpg و 02-02-img.jpg) برای وقتی که بعداً یک آیتم بین دو شماره
          قبلی اضافه شده و کاربر نمی‌خواهد همه فایل‌های بعدی را دوباره نام‌گذاری کند.
        - نام کامپوزیشن‌ها (که در بخش ۲ ساخته شده‌اند) با یک عدد ترتیبی شروع می‌شوند
          (مثل mainComp | 001 | ...).
        - چون عدد دقیق فایل با عدد دقیق کامپوزیشن لزوماً یکی نیست (به خاطر زیرشماره‌ها)،
          تطبیق فقط بر اساس «ترتیب» انجام می‌شود: فایل اول با کامپ اول، فایل دوم با کامپ دوم،
          و به همین ترتیب — صرف‌نظر از عدد دقیق داخل نامشان.
        - فقط کامپوزیشن‌هایی که به‌صورت لایه داخل کامپوزیشن فعال هستند بررسی می‌شوند
          (نه کل پروژه)، تا اگر چند دسته کامپوزیشن مشابه در پروژه وجود داشت تداخلی پیش نیاید.
    */

    // استخراج کلید مرتب‌سازی طبیعی از یک نام:
    // ابتدا بررسی می‌کند آیا نام با الگوی کامپوزیشن‌های ساخته‌شده توسط بخش ۲ شروع می‌شود
    // (یعنی "... | 001 | ..." ) و عدد را از آخرین بخش استخراج می‌کند.
    // اگر نه، الگوی فایل‌های شماره‌دار (مثلاً "01-img.jpg") را بررسی می‌کند.
    // مثال‌ها:
    //   "MainComp | 001 | 00-00-00 - 01-30-00" -> [1]
    //   "02-01-img.jpg" -> [2, 1]
    //   "01-img.jpg" -> [1]
    //   "003" -> [3]
    // تبدیل ارقام فارسی/عربی به ارقام انگلیسی برای مرتب‌سازی درست
    function normalizeDigitsForSort(str) {
        str = String(str);
        var out = "";
        for (var i = 0; i < str.length; i++) {
            var code = str.charCodeAt(i);
            if (code >= 0x06F0 && code <= 0x06F9) {        // ۰ تا ۹ فارسی
                out += String.fromCharCode(code - 0x06F0 + 48);
            } else if (code >= 0x0660 && code <= 0x0669) { // ٠ تا ٩ عربی
                out += String.fromCharCode(code - 0x0660 + 48);
            } else {
                out += str.charAt(i);
            }
        }
        return out;
    }

    function extractNaturalSortKey(name) {

        name = normalizeDigitsForSort(name);

        // الگوی ۱: Compositionهای ساخته‌شده توسط بخش ۲ (حاوی " | " و عدد)
        var compMatch = name.match(/\|\s*0*(\d+)\s*\|/);
        if (compMatch) {
            return [parseInt(compMatch[1], 10), -1];
        }

        // الگوی ۲: فایل‌های شماره‌دار (شروع با عدد)
        var fileMatch = name.match(/^0*(\d+)(?:[-_.](\d+))?/);
        if (fileMatch) {
            return [parseInt(fileMatch[1], 10), fileMatch[2] ? parseInt(fileMatch[2], 10) : -1];
        }

        return null;
    }

    function compareNaturalKeys(a, b) {
        if (a[0] !== b[0]) return a[0] - b[0];
        return a[1] - b[1];
    }

    // فایل‌های قابل استفاده (عکس/ویدئو) را از یک پوشه پروژه با کلید مرتب‌سازی برمی‌گرداند.
    // اگر recursive=true باشد، تمام زیرپوشه‌ها هم بررسی می‌شوند.
    function collectNumberedItemsFromFolder(folderItem, recursive) {

        var results = [];

        function walk(folder) {
            for (var i = 1; i <= folder.numItems; i++) {
                var item = folder.item(i);

                if (item instanceof FolderItem) {
                    if (recursive) walk(item);
                    continue;
                }

                // فقط فوتیج‌های قابل استفاده (عکس/ویدئو)، نه پوشه یا کامپوزیشن
                if (!(item instanceof FootageItem)) continue;

                var hasVideo = true;
                try { hasVideo = (item.hasVideo !== false); } catch (e) {}
                if (!hasVideo) continue;

                var key = extractNaturalSortKey(item.name);
                if (!key) continue; // فایل‌هایی که با عدد شروع نمی‌شوند نادیده گرفته می‌شوند

                results.push({ item: item, key: key, name: item.name });
            }
        }

        walk(folderItem);

        results.sort(function (a, b) {
            var c = compareNaturalKeys(a.key, b.key);
            if (c !== 0) return c;
            return compareNamesNatural(a.name, b.name);
        });

        return results;
    }

    // کامپوزیشن‌هایی که به‌صورت لایه داخل mainComp هستند و نامشان با عدد شروع می‌شود را برمی‌گرداند.
    // ترتیب: از لایه پایین (نزدیک‌ترین زمان در تایم‌لاین) به لایه بالا.
    // در افترافکت layer(1) بالاترین لایه و layer(numLayers) پایین‌ترین لایه است.
    function collectNumberedCompsInMainComp(mainComp) {

        var results = [];

        for (var i = mainComp.numLayers; i >= 1; i--) {
            var layer = mainComp.layer(i);
            var source = layer.source;

            if (!source || !(source instanceof CompItem)) continue;

            var key = extractNaturalSortKey(source.name);
            if (!key) continue;

            results.push({ layer: layer, comp: source, key: key, name: source.name });
        }

        results.sort(function (a, b) {
            var c = compareNaturalKeys(a.key, b.key);
            if (c !== 0) return c;
            return compareNamesNatural(a.name, b.name);
        });

        return results;
    }

    // پوشه انتخاب‌شده در Project panel را برمی‌گرداند (یا null اگر پوشه‌ای انتخاب نشده)
    function getSelectedProjectFolder() {

        var sel = app.project.selection;

        for (var i = 0; i < sel.length; i++) {
            if (sel[i] instanceof FolderItem) return sel[i];
        }

        return null;
    }

    // ---------------------------------------------------------------
    //  ابزارهای مشترک برای حالت‌های جدید چیدمان (بخش ۴)
    // ---------------------------------------------------------------

    // ترتیب حروف الفبای فارسی برای مرتب‌سازی نام‌های فارسی
    var PERSIAN_SORT_ORDER = "آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی";

    function normalizePersianChar(ch) {
        var map = {
            "ي": "ی", "ى": "ی", "ئ": "ی",
            "ك": "ک",
            "ة": "ه", "ۀ": "ه",
            "أ": "ا", "إ": "ا",
            "ؤ": "و"
        };
        return map[ch] || ch;
    }

    function charSortRank(ch) {
        var c = normalizePersianChar(ch);
        var idx = PERSIAN_SORT_ORDER.indexOf(c);
        if (idx >= 0) return 1000 + idx;
        return c.charCodeAt(0);
    }

    function compareSortText(a, b) {
        var n = Math.min(a.length, b.length);
        for (var i = 0; i < n; i++) {
            var wa = charSortRank(a.charAt(i));
            var wb = charSortRank(b.charAt(i));
            if (wa !== wb) return wa - wb;
        }
        return a.length - b.length;
    }

    // کلید مرتب‌سازی طبیعی عمومی: هر عددی داخل نام به‌صورت عددی مقایسه می‌شود
    // و نیازی به شروع نام با عدد نیست. مثال: "img10" بعد از "img9" می‌آید.
    function extractGeneralNaturalKey(name) {
        var base = String(name).replace(/\.[^.]*$/, ""); // حذف پسوند برای مرتب‌سازی بهتر
        base = normalizeDigitsForSort(base).toLowerCase();
        var tokens = [];
        var re = /(\d+)|(\D+)/g;
        var m;
        while ((m = re.exec(base)) !== null) {
            if (m[1]) {
                tokens.push(parseInt(m[1], 10));
            } else {
                tokens.push(m[2]);
            }
        }
        return tokens;
    }

    function compareGeneralNaturalKeys(a, b) {
        var n = Math.min(a.length, b.length);
        for (var i = 0; i < n; i++) {
            var ta = a[i];
            var tb = b[i];
            var aNum = (typeof ta === "number");
            var bNum = (typeof tb === "number");
            if (aNum && bNum) {
                if (ta !== tb) return ta - tb;
            } else if (aNum !== bNum) {
                return aNum ? -1 : 1; // اعداد قبل از حروف
            } else if (ta !== tb) {
                return compareSortText(ta, tb);
            }
        }
        if (a.length !== b.length) return a.length - b.length;
        return 0;
    }

    function compareNamesNatural(a, b) {
        return compareGeneralNaturalKeys(
            extractGeneralNaturalKey(a),
            extractGeneralNaturalKey(b)
        );
    }

    // جمع‌آوری همه فایل‌های تصویری/ویدئویی از پوشه انتخاب‌شده و «تمام» زیرپوشه‌های آن
    // (صرف‌نظر از عمق تودرتویی پوشه‌ها)
    function collectFootageRecursive(folderItem) {
        var results = [];
        for (var i = 1; i <= folderItem.numItems; i++) {
            var item = folderItem.item(i);
            if (item instanceof FolderItem) {
                var sub = collectFootageRecursive(item);
                for (var s = 0; s < sub.length; s++) results.push(sub[s]);
            } else if (item instanceof FootageItem) {
                var hasVideo = true;
                try { hasVideo = (item.hasVideo !== false); } catch (e) {}
                if (hasVideo) results.push({ item: item, name: item.name });
            }
        }
        return results;
    }

    function sortFootageByName(results) {
        for (var i = 0; i < results.length; i++) {
            results[i].key = extractGeneralNaturalKey(results[i].name);
        }
        results.sort(function (a, b) { return compareGeneralNaturalKeys(a.key, b.key); });
        return results;
    }

    // بُر زدن (Fisher–Yates) برای چیدمان تصادفی
    function shuffleFootage(results) {
        for (var i = results.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = results[i];
            results[i] = results[j];
            results[j] = tmp;
        }
        return results;
    }

    // همه کامپوزیشن‌هایی که به‌صورت لایه داخل mainComp هستند، مرتب‌شده بر اساس
    // زمان شروع لایه در تایم‌لاین (زودترین شروع = اول). نام کامپوزیشن مهم نیست.
    // چون فقط لایه‌های داخل کامپوزیشن فعال بررسی می‌شوند، اگر چند سری کامپوزیشن
    // (چند آهنگ) در پروژه باشد، فقط سریِ مربوط به کامپوزیشن فعال استفاده می‌شود.
    function collectCompsByStartTime(mainComp) {
        var results = [];
        for (var i = mainComp.numLayers; i >= 1; i--) {
            var layer = mainComp.layer(i);
            var source = layer.source;
            if (!source || !(source instanceof CompItem)) continue;
            results.push({ layer: layer, comp: source, startTime: layer.startTime, name: source.name });
        }
        results.sort(function (a, b) {
            if (a.startTime !== b.startTime) return a.startTime - b.startTime;
            return a.layer.index - b.layer.index;
        });
        return results;
    }

    // جای‌گذاری هر فایل به‌صورت لایه اول (بالای همه لایه‌ها) از زمان صفر
    // داخل کامپوزیشن متناظرش
    function placeAssetsIntoComps(assets, comps) {
        var count = Math.min(assets.length, comps.length);
        for (var i = 0; i < count; i++) {
            var newLayer = comps[i].comp.layers.add(assets[i].item);
            newLayer.startTime = 0;
            newLayer.moveToBeginning();
        }
        return count;
    }

    // اجرای چیدمان — mode: "startTime" | "name" | "random"
    function runPlacement(mode, mainCompOverride) {

        var undoNames = {
            startTime: "Place Assets By Comp Start Time",
            name:      "Place Assets By Name (Recursive)",
            random:    "Place Assets Randomly"
        };
        var modeNames = {
            startTime: "بر اساس زمان شروع کامپوزیشن‌ها",
            name:      "به ترتیب اسم (همه زیرپوشه‌ها)",
            random:    "به‌صورت تصادفی"
        };

        app.beginUndoGroup(undoNames[mode] || "Place Assets");

        try {

            var mainComp = mainCompOverride || getActiveCompSmart();
            if (!mainComp) {
                alert(
                    "کامپوزیشن مادر مشخص نیست.\n\n" +
                    "لطفاً از لیست «کامپ مادر» در بالای همین بخش، کامپوزیشنی را که کامپ‌های سکانس داخل آن هستند انتخاب کنید."
                );
                return;
            }

            var folder = getSelectedProjectFolder();
            if (!folder) {
                alert(
                    "ابتدا پوشه حاوی عکس/فیلم‌ها را در پنل Project انتخاب کنید.\n\n" +
                    "کامپ مادر را هم از لیست بالای بخش ۳ انتخاب کنید."
                );
                return;
            }

            var comps = collectCompsByStartTime(mainComp);
            if (comps.length === 0) {
                alert(
                    "هیچ کامپوزیشنی به‌صورت لایه داخل «" + mainComp.name + "» پیدا نشد.\n\n" +
                    "ابتدا از بخش ۲ برای ساخت کامپوزیشن‌ها استفاده کنید، یا مطمئن شوید «کامپ مادر» درست انتخاب شده است."
                );
                return;
            }

            var assets;

            if (mode === "startTime") {
                // فایل‌های شماره‌دار (مثل 01-img.jpg) به ترتیب عدد، داخل کامپوزیشن‌هایی
                // که بر اساس زمان شروعشان مرتب شده‌اند چیده می‌شوند. زیرپوشه‌ها هم بررسی می‌شوند.
                assets = collectNumberedItemsFromFolder(folder, true);
                if (assets.length === 0) {
                    // اگر فایل شماره‌داری نبود، همه فایل‌های پوشه و زیرپوشه‌ها
                    // به ترتیب طبیعی اسم استفاده می‌شوند (شماره ابتدای نام لازم نیست).
                    assets = sortFootageByName(collectFootageRecursive(folder));
                }
            } else {
                // همه ویدئوها/عکس‌های پوشه + تمام زیرپوشه‌ها (بدون نیاز به شماره در نام)
                assets = collectFootageRecursive(folder);
                if (mode === "random") {
                    shuffleFootage(assets);
                } else {
                    sortFootageByName(assets);
                }
            }

            if (assets.length === 0) {
                alert("هیچ فایل ویدئویی/تصویری قابل استفاده در پوشه «" + folder.name + "» پیدا نشد.");
                return;
            }

            var placed = placeAssetsIntoComps(assets, comps);

            var extraMsg = "";
            if (assets.length !== comps.length) {
                extraMsg = "\n\nتوجه: تعداد فایل‌ها (" + assets.length + ") با تعداد کامپوزیشن‌ها (" +
                    comps.length + ") برابر نبود؛ فقط " + placed + " مورد جفت شدند.";
            }

            alert(
                "انجام شد.\n\n" +
                "کامپ مادر: " + mainComp.name + "\n" +
                "کامپوزیشن‌های پیدا‌شده (لایه‌های داخل آن): " + comps.length + "\n" +
                "فایل‌های پیدا‌شده: " + assets.length + "\n" +
                "حالت چیدمان: " + (modeNames[mode] || mode) + "\n" +
                "تعداد جای‌گذاری‌شده: " + placed +
                extraMsg
            );

        } catch (err) {
            alert("خطا در جای‌گذاری فایل‌ها:\n\n" + err.toString() + (err.line ? "\nLine: " + err.line : ""));
        } finally {
            app.endUndoGroup();
        }
    }

    function runAssetPlacer(mainCompOverride) {

        app.beginUndoGroup("Place Numbered Assets Into Comps");

        try {

            var mainComp = mainCompOverride || getActiveCompSmart();
            if (!mainComp) {
                alert(
                    "کامپوزیشن مادر مشخص نیست.\n\n" +
                    "لطفاً از لیست «کامپ مادر» در بالای همین بخش، کامپوزیشنی را که کامپ‌های سکانس داخل آن هستند انتخاب کنید."
                );
                return;
            }

            var folder = getSelectedProjectFolder();
            if (!folder) {
                alert(
                    "ابتدا پوشه حاوی عکس‌ها/فیلم‌ها را در پنل Project انتخاب کنید.\n\n" +
                    "فایل‌ها باید با یک عدد شروع شوند (مثل 01-img.jpg)."
                );
                return;
            }

            var assets = collectNumberedItemsFromFolder(folder);
            if (assets.length === 0) {
                alert("هیچ فایل شماره‌داری در پوشه «" + folder.name + "» پیدا نشد.");
                return;
            }

            var comps = collectNumberedCompsInMainComp(mainComp);
            if (comps.length === 0) {
                alert(
                    "هیچ کامپوزیشن شماره‌داری به‌صورت لایه داخل «" + mainComp.name + "» پیدا نشد.\n\n" +
                    "ابتدا از بخش ۲ برای ساخت کامپوزیشن‌ها استفاده کنید."
                );
                return;
            }

            var pairCount = Math.min(assets.length, comps.length);
            var placed = 0;

            for (var i = 0; i < pairCount; i++) {

                var asset = assets[i].item;
                var targetComp = comps[i].comp;

                var newLayer = targetComp.layers.add(asset);
                newLayer.startTime = 0;
                newLayer.moveToBeginning();
            }
            placed = pairCount;

            var extraMsg = "";
            if (assets.length !== comps.length) {
                extraMsg = "\n\nتوجه: تعداد فایل‌ها (" + assets.length + ") با تعداد کامپوزیشن‌ها (" +
                    comps.length + ") برابر نبود؛ فقط " + pairCount + " مورد اول جفت شدند.";
            }

            alert(
                "انجام شد.\n\n" +
                "فایل‌های شماره‌دار پیدا‌شده: " + assets.length + "\n" +
                "کامپوزیشن‌های شماره‌دار پیدا‌شده: " + comps.length + "\n" +
                "تعداد جای‌گذاری‌شده: " + placed +
                extraMsg
            );

        } catch (err) {
            alert("خطا در جای‌گذاری فایل‌ها:\n\n" + err.toString() + (err.line ? "\nLine: " + err.line : ""));
        } finally {
            app.endUndoGroup();
        }
    }

    // ================================================================
    //  ساخت پنجره/پنل
    // ================================================================

    function buildUI(thisObj) {

        var win = (thisObj instanceof Panel)
            ? thisObj
            : new Window("palette", "Beat Marker & Comp Splitter", undefined, { resizeable: true });

        win.orientation = "column";
        win.alignChildren = ["fill", "top"];
        win.spacing = 8;
        win.margins = 12;
        win.minimumSize = [340, 720];

        try {
            win.graphics.backgroundColor = win.graphics.newBrush(win.graphics.BrushType.SOLID_COLOR, COLORS.panelBg);
        } catch (e) {}

        // ---------- عنوان ----------
        var titleGroup = win.add("group");
        titleGroup.orientation = "column";
        titleGroup.alignChildren = ["left", "top"];
        var titleText = titleGroup.add("statictext", undefined, "Beat Marker & Composition Splitter");
        try { var titleFont = makeUIFont(15, true); if (titleFont) titleText.graphics.font = titleFont; } catch (e) {}
        var subtitleText = titleGroup.add("statictext", undefined, "آنالیز موزیک، مارکرگذاری خودکار و ساخت کامپوزیشن بین مارکرها");
        try { var subtitleFont = makeUIFont(10, false); if (subtitleFont) subtitleText.graphics.font = subtitleFont; } catch (e) {}

        win.add("panel").preferredSize = [-1, 1]; // خط جداکننده نازک

        // ================================================================
        // بخش ۱ — آنالیز موزیک / تشخیص ضرب‌آهنگ
        // ================================================================

        var sec1 = win.add("panel", undefined, "");
        sec1.orientation = "column";
        sec1.alignChildren = ["fill", "top"];
        sec1.spacing = 6;
        sec1.margins = [10, 12, 10, 10];

        makeSectionHeader(sec1, "۱) آنالیز موزیک و مارکرگذاری (اختیاری)",
            "اگر موزیک از قبل مارکر ندارد، لایه صوتی یا ویدئویی دارای صدا را در Timeline انتخاب کنید و این بخش را اجرا کنید.\n\n" +
            "حساسیت (Threshold): عدد کمتر یعنی حساس‌تر (هر صدایی مارکر می‌خورد)، عدد بیشتر یعنی فقط ضربه‌های محکم.\n" +
            "حداقل فاصله مارکرها: حداقل فاصله زمانی (فریم) بین دو مارکر متوالی، برای جلوگیری از مارکرهای چسبیده.\n" +
            "میانگین‌گیری: صاف کردن نویز دامنه صدا قبل از تشخیص ضربه‌ها (۰ = خاموش).");

        // --- Threshold ---
        var thRow = sec1.add("group");
        thRow.orientation = "row";
        thRow.alignChildren = ["left", "center"];
        thRow.add("statictext", undefined, "حساسیت (Threshold):").preferredSize = [130, -1];
        var thSlider = thRow.add("slider", undefined, DEFAULTS.threshold, 0, 100);
        thSlider.preferredSize = [140, -1];
        var thValue = thRow.add("edittext", undefined, String(DEFAULTS.threshold));
        thValue.preferredSize = [45, -1];

        thSlider.onChanging = function () { thValue.text = String(Math.round(thSlider.value)); };
        thValue.onChange = function () {
            var v = parseFloat(thValue.text);
            if (isNaN(v)) v = DEFAULTS.threshold;
            v = Math.max(0, Math.min(100, v));
            thValue.text = String(v);
            thSlider.value = v;
        };

        // --- Min spacing ---
        var spRow = sec1.add("group");
        spRow.orientation = "row";
        spRow.alignChildren = ["left", "center"];
        spRow.add("statictext", undefined, "حداقل فاصله مارکرها:").preferredSize = [130, -1];
        var spValue = spRow.add("edittext", undefined, String(DEFAULTS.minSpacingFrames));
        spValue.preferredSize = [60, -1];
        spRow.add("statictext", undefined, "فریم");

        // --- Smoothing ---
        var smRow = sec1.add("group");
        smRow.orientation = "row";
        smRow.alignChildren = ["left", "center"];
        smRow.add("statictext", undefined, "میانگین‌گیری (Smoothing):").preferredSize = [130, -1];
        var smValue = smRow.add("edittext", undefined, String(DEFAULTS.smoothing));
        smValue.preferredSize = [60, -1];
        smRow.add("statictext", undefined, "کی‌فریم (۰ = خاموش)");

        var btnRow1 = sec1.add("group");
        btnRow1.orientation = "row";
        btnRow1.alignment = ["fill", "top"];
        btnRow1.alignChildren = ["fill", "top"];

        var analyzeBtn = makeRoundButton(btnRow1, "آنالیز و مارکرگذاری", { primary: true, width: 260, height: 34, bold: true });

        analyzeBtn.onClick = function () {
            var threshold = parseFloat(thValue.text);
            var minSpacing = parseInt(spValue.text, 10);
            var smoothing = parseInt(smValue.text, 10);

            if (isNaN(threshold)) threshold = DEFAULTS.threshold;
            if (isNaN(minSpacing) || minSpacing < 0) minSpacing = DEFAULTS.minSpacingFrames;
            if (isNaN(smoothing) || smoothing < 0) smoothing = DEFAULTS.smoothing;

            runBeatDetection({
                threshold: threshold,
                minSpacingFrames: minSpacing,
                smoothing: smoothing
            });
        };

        win.add("panel").preferredSize = [-1, 1];

        // ================================================================
        // بخش ۲ — ساخت کامپوزیشن بین مارکرها
        // ================================================================

        var sec2 = win.add("panel", undefined, "");
        sec2.orientation = "column";
        sec2.alignChildren = ["fill", "top"];
        sec2.spacing = 6;
        sec2.margins = [10, 12, 10, 10];

        makeSectionHeader(sec2, "۲) ساخت Composition بین هر دو مارکر",
            "بین هر دو مارکر متوالی روی لایه، یک Composition جدید (با اندازه و فریم‌ریت کامپوزیشن اصلی) می‌سازد و آن را دقیقاً سر زمان مارکر شروعش، به‌صورت لایه، داخل کامپوزیشن اصلی هم اضافه می‌کند.\n\n" +
            "اگر موزیک از قبل مارکر دارد (مثلاً از Adobe Audition)، نیازی به بخش ۱ نیست — کافی است لایه مارکردار را انتخاب کنید (یا انتخاب نکنید تا خودکار پیدا شود) و همین دکمه را بزنید.");

        var btnRow2 = sec2.add("group");
        btnRow2.orientation = "row";
        btnRow2.alignment = ["fill", "top"];
        btnRow2.alignChildren = ["fill", "top"];

        var splitBtn = makeRoundButton(btnRow2, "ساخت کامپوزیشن‌ها", { primary: true, width: 260, height: 34, bold: true });
        splitBtn.onClick = function () {
            runCompSplitter();
            // لیست «کامپ مادر» را تازه کن تا کامپوزیشن تازه‌ساخته‌شده هم در دسترس باشد
            try { refreshTargetCompList(true); } catch (e) {}
        };

        win.add("panel").preferredSize = [-1, 1];

        // ================================================================
        // بخش ۳ — قرار دادن عکس/فیلم شماره‌دار داخل کامپوزیشن مرتبط
        // ================================================================

        var sec3 = win.add("panel", undefined, "");
        sec3.orientation = "column";
        sec3.alignChildren = ["fill", "top"];
        sec3.spacing = 6;
        sec3.margins = [10, 12, 10, 10];

        makeSectionHeader(sec3, "۳) قرار دادن فایل‌ها در کامپوزیشن‌ها",
            "اول از لیست «کامپ مادر» کامپوزیشن اصلی را انتخاب کنید (همان کامپوزیشنی که کامپ‌های سکانس داخلش هستند). این کار باعث می‌شود اگر چند آهنگ/چند سری کامپوزیشن در یک پروژه دارید، فایل‌ها اشتباهی داخل سری دیگر قرار نگیرند.\n\n" +
            "سپس یک پوشه از پنل Project (حاوی عکس/فیلم‌های شماره‌دار مثل 01-img.jpg، 02-video.mp4) را انتخاب کنید و دکمه را بزنید.\n\n" +
            "فایل‌ها بر اساس عدد ابتدای نامشان مرتب می‌شوند و به ترتیب، هرکدام داخل یکی از کامپوزیشن‌های شماره‌دار موجود در کامپ مادر (که در بخش ۲ ساخته شده‌اند) به‌عنوان لایه اول از زمان صفر قرار می‌گیرند.\n\n" +
            "فایل اول با کامپ اول، فایل دوم با کامپ دوم و به همین ترتیب جفت می‌شود — عدد دقیق نام مهم نیست، فقط ترتیب. اگر بین دو شماره یک فایل جدید اضافه کرده‌اید (مثل 02-01، 02-02)، همچنان ترتیب درست رعایت می‌شود.");

        // ---- انتخاب کامپوزیشن مادر (برای جدا نگه داشتن چند آهنگ در یک پروژه) ----
        var targetRow = sec3.add("group");
        targetRow.orientation = "row";
        targetRow.alignment = ["fill", "top"];
        targetRow.alignChildren = ["left", "center"];

        var targetLabel = targetRow.add("statictext", undefined, "کامپ مادر:");
        targetLabel.preferredSize = [62, -1];

        var targetCompDrop = targetRow.add("dropdown", undefined, undefined, { name: "targetComp" });
        targetCompDrop.preferredSize = [160, -1];
        targetCompDrop.helpTip = "کامپوزیشنی را انتخاب کنید که کامپ‌های سکانس (ساخته‌شده در بخش ۲) به‌صورت لایه داخل آن هستند.";

        var refreshCompBtn = makeRoundButton(targetRow, "به‌روز", { width: 52, height: 24, fontSize: 10 });
        refreshCompBtn.helpTip = "لیست کامپوزیشن‌ها را دوباره می‌خواند. اگر کامپ جدیدی ساختید، یک بار این دکمه را بزنید.";

        var targetCompIds = [];

        function getSelectedTargetCompId() {
            if (!targetCompDrop || !targetCompDrop.selection) return 0;
            var idx = targetCompDrop.selection.index;
            if (idx < 0 || idx >= targetCompIds.length) return 0;
            return targetCompIds[idx] || 0;
        }

        function getTargetComp() {
            var id = getSelectedTargetCompId();
            if (!id) return null;
            var item = findProjectItemById(id);
            if (item instanceof CompItem) return item;
            return null;
        }

        function requireTargetComp() {
            var comp = getTargetComp();
            if (!comp) {
                alert(
                    "ابتدا از لیست «کامپ مادر» کامپوزیشن اصلی را انتخاب کنید.\n\n" +
                    "منظور کامپوزیشنی است که کامپ‌های سکانس (ساخته‌شده در بخش ۲) به‌صورت لایه داخل آن قرار دارند."
                );
            }
            return comp;
        }

        function refreshTargetCompList(preferActive) {
            var currentId = getSelectedTargetCompId();
            var active = app.project.activeItem;
            var preferredId = currentId;

            if (preferActive && active instanceof CompItem) preferredId = active.id;
            if (!preferredId && active instanceof CompItem) preferredId = active.id;
            if (!preferredId && lastActiveComp && isItemInProject(lastActiveComp)) preferredId = lastActiveComp.id;

            var comps = [];
            for (var i = 1; i <= app.project.numItems; i++) {
                var item = app.project.item(i);
                if (item instanceof CompItem) comps.push(item);
            }
            comps.sort(function (a, b) { return compareNamesNatural(a.name, b.name); });

            targetCompDrop.removeAll();
            targetCompIds = [0];
            targetCompDrop.add("item", "— انتخاب کامپوزیشن مادر —");
            for (var c = 0; c < comps.length; c++) {
                targetCompDrop.add("item", comps[c].name);
                targetCompIds.push(comps[c].id);
            }

            var selectedIndex = 0;
            for (var k = 0; k < targetCompIds.length; k++) {
                if (targetCompIds[k] === preferredId) { selectedIndex = k; break; }
            }
            if (targetCompDrop.items.length > selectedIndex) {
                targetCompDrop.selection = targetCompDrop.items[selectedIndex];
            }

            var chosen = getTargetComp();
            if (chosen) rememberActiveComp(chosen);
        }

        targetCompDrop.onChange = function () {
            var chosen = getTargetComp();
            if (chosen) rememberActiveComp(chosen);
        };

        refreshCompBtn.onClick = function () { refreshTargetCompList(true); };

        // لیست اولیه: کامپ فعال یا آخرین کامپ کاری انتخاب می‌شود
        refreshTargetCompList(false);

        var btnRow3 = sec3.add("group");
        btnRow3.orientation = "row";
        btnRow3.alignment = ["fill", "top"];
        btnRow3.alignChildren = ["fill", "top"];

        var placeBtn = makeRoundButton(btnRow3, "قرار دادن فایل‌ها در کامپوزیشن‌ها", { primary: true, width: 260, height: 34, bold: true });
        placeBtn.onClick = function () {
            var target = requireTargetComp();
            if (target) runAssetPlacer(target);
        };

        win.add("panel").preferredSize = [-1, 1];

        // ================================================================
        // بخش ۴ — چیدمان فایل‌ها: زمان شروع / ترتیب اسم / تصادفی
        // ================================================================

        var sec4 = win.add("panel", undefined, "");
        sec4.orientation = "column";
        sec4.alignChildren = ["fill", "top"];
        sec4.spacing = 6;
        sec4.margins = [10, 12, 10, 10];

        makeSectionHeader(sec4, "۴) چیدمان فایل‌ها (زمان شروع / اسم / تصادفی)",
            "همان کامپوزیشن «کامپ مادر» که در بخش ۳ انتخاب کردید، مبنای این بخش هم هست. کافی است پوشه عکس/فیلم‌ها را در پنل Project انتخاب کنید و یکی از دکمه‌های زیر را بزنید.\n\n" +
            "• زمان شروع: ترتیب کامپوزیشن‌ها از زمان شروع لایه‌شان در تایم‌لاین درمی‌آید (زودترین شروع = اول) و فایل‌ها به همان ترتیب چیده می‌شوند — نام کامپوزیشن لازم نیست شماره داشته باشد.\n" +
            "• ترتیب اسم: همه ویدئوهای پوشه انتخاب‌شده و تمام زیرپوشه‌هایش، بدون نیاز به شماره ابتدای نام، به ترتیب طبیعی اسم (عدد یا حروف) چیده می‌شوند.\n" +
            "• تصادفی: همه ویدئوهای پوشه و زیرپوشه‌ها با ترتیب کاملاً تصادفی چیده می‌شوند (مثلاً ۲۰ زیرپوشه با ۵ تا ۲۰ ویدئو در هرکدام).\n\n" +
            "در هر سه حالت فایل‌ها به‌صورت لایه اول از زمان صفر داخل هر کامپوزیشن قرار می‌گیرند.");

        var btnByTime = makeRoundButton(sec4, "چیدمان بر اساس زمان شروع", { primary: true, width: 300, height: 34, bold: true, fontSize: 11 });
        btnByTime.helpTip = "ترتیب کامپوزیشن‌ها از زمان شروع لایه‌شان در تایم‌لاین فهمیده می‌شود (زودترین = اول).";
        btnByTime.onClick = function () {
            var target = requireTargetComp();
            if (target) runPlacement("startTime", target);
        };

        var btnByName = makeRoundButton(sec4, "چیدمان به ترتیب اسم (زیرپوشه‌ها)", { primary: true, width: 300, height: 34, bold: true, fontSize: 11 });
        btnByName.helpTip = "همه ویدئوهای پوشه و زیرپوشه‌ها (حتی بدون شماره در نام) به ترتیب طبیعی اسم چیده می‌شوند.";
        btnByName.onClick = function () {
            var target = requireTargetComp();
            if (target) runPlacement("name", target);
        };

        var btnRandom = makeRoundButton(sec4, "چیدمان تصادفی ویدئوها", { primary: true, width: 300, height: 34, bold: true, fontSize: 11 });
        btnRandom.helpTip = "همه ویدئوهای پوشه و زیرپوشه‌ها با ترتیب تصادفی (بدون توجه به نام) چیده می‌شوند.";
        btnRandom.onClick = function () {
            var target = requireTargetComp();
            if (target) runPlacement("random", target);
        };

        // ---------- پایین: نسخه ----------
        var footer = win.add("statictext", undefined, "نسخه ۱.۳  —  AE Beat Marker & Comp Splitter");
        try { footer.graphics.foregroundColor = footer.graphics.newPen(footer.graphics.PenType.SOLID_COLOR, COLORS.textDim, 1); } catch (e) {}

        win.onResizing = win.onResize = function () { this.layout.resize(); };

        if (win instanceof Window) {
            win.center();
            win.show();
        } else {
            win.layout.layout(true);
        }

        return win;
    }

    buildUI(thisObj);

})(this);
