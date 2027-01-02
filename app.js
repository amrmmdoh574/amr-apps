/* Amr Apps — the whole site is built from apps.json. */
(function () {
    'use strict';

    var root = document.getElementById('app');
    var baseTitle = document.title;
    var data = null;

    // عدّاد صامت. لو السكربت مش متحمّل أو اتوقف، الصفحة بتكمل عادي من غيره.
    var countQueue = [];

    function flushCount() {
        if (!window.goatcounter || typeof window.goatcounter.count !== 'function') return false;
        while (countQueue.length) {
            try {
                window.goatcounter.count(countQueue.shift());
            } catch (e) {
                countQueue.length = 0;
                return true;
            }
        }
        return true;
    }

    function pushCount(item) {
        countQueue.push(item);
        if (flushCount()) return;
        var tries = 0;
        var timer = setInterval(function () {
            if (flushCount() || ++tries > 40) clearInterval(timer);
        }, 250);
    }

    function trackPage(path) {
        pushCount({ path: path });
    }

    function trackEvent(name) {
        pushCount({ path: name, event: true });
    }

    function trackVisitor() {
        try {
            if (window.localStorage.getItem('amr-seen') === '1') return;
            window.localStorage.setItem('amr-seen', '1');
        } catch (e) {
            // متصفح خاص: بنحسبها زيارة عادي
        }
        trackEvent('visitor');
    }

    var ICON_DOWNLOAD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 20h14"/></svg>';
    var ICON_BACK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
    var ICON_CHEV = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>';
    var ICON_VERIFIED = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#2f7cf6" d="M12 1.8l2.5 1.9 3.1.2 1 3 2.5 1.8-1 3 1 3-2.5 1.8-1 3-3.1.2L12 22.2l-2.5-1.9-3.1-.2-1-3L2.9 15.3l1-3-1-3L5.4 7.5l1-3 3.1-.2z"/><path fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m8.3 12.3 2.5 2.4 4.9-5"/></svg>';

    function esc(value) {
        return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function visibleApps() {
        return (data.apps || []).filter(function (app) { return !app.hidden; });
    }

    function absolute(path) {
        if (!path) return '';
        return /^https?:/i.test(path) ? path : path.replace(/^\.?\//, '');
    }

    function applyTheme() {
        var theme = data.site.theme === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', theme);
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b0b0d' : '#a8a9b0');
        var accent = data.site.accent;
        if (accent && /^#[0-9a-fA-F]{6}$/.test(accent) && theme === 'light') {
            document.documentElement.style.setProperty('--accent', accent);
        } else if (theme === 'dark') {
            document.documentElement.style.setProperty('--accent', '#e9b44c');
        }
    }

    function avatar(site) {
        var src = absolute(site.avatar);
        if (src) {
            return '<div class="avatar"><img src="' + esc(src) + '" alt="' + esc(site.name || '') + '" /></div>';
        }
        var letter = (site.name || site.brand || 'A').trim().charAt(0);
        return '<div class="avatar" aria-hidden="true">' + esc(letter) + '</div>';
    }

    function appIcon(app, big) {
        var cls = big ? 'app-icon' : 'card-icon';
        var src = absolute(app.icon);
        if (src) {
            return '<span class="' + cls + '"><img src="' + esc(src) + '" alt="" loading="lazy" /></span>';
        }
        return '<span class="' + cls + '" aria-hidden="true">' + esc(app.letter || app.name.charAt(0)) + '</span>';
    }

    function badge(app) {
        return app.badge ? '<span class="badge">' + esc(app.badge) + '</span>' : '';
    }

    function downloadLink(app, primary) {
        if (!app.file) return '';
        var href = /^https?:/i.test(app.file) ? app.file : absolute(app.file);
        return '<a class="download' + (primary ? ' is-primary' : '') + '" href="' + esc(href) + '"' +
            (app.fileName ? ' download="' + esc(app.fileName) + '"' : '') + '>' +
            ICON_DOWNLOAD + '<span>حمّل التطبيق</span></a>';
    }

    function downloadCard(app) {
        if (!app.file) return '';
        var href = /^https?:/i.test(app.file) ? app.file : absolute(app.file);
        return '<a class="download-card" href="' + esc(href) + '"' +
            (app.fileName ? ' download="' + esc(app.fileName) + '"' : '') + '>' +
            '<span>حمّل التطبيق</span><span class="dl-icon">' + ICON_DOWNLOAD + '</span></a>';
    }

    function steps() {
        var items = (data.site.installSteps || []).map(function (step, i) {
            return '<li><span class="n">' + (i + 1) + '</span><span>' + esc(step) + '</span></li>';
        }).join('');
        return '<section class="card block"><h2 class="block-title">إزاي تثبّت التطبيق</h2><ol class="steps">' + items + '</ol></section>';
    }

    function foot() {
        return '<p class="foot">آخر تحديث: ' + esc(data.site.updated || '') + '</p>';
    }

    function card(app) {
        return '<article class="card" data-app="' + esc(app.id) + '">' +
            '<a class="card-head" href="#/' + encodeURIComponent(app.id) + '">' +
                appIcon(app, false) +
                '<span class="card-text">' +
                    '<span class="card-name">' + esc(app.name) + badge(app) + '</span>' +
                    '<span class="card-desc">' + esc(app.tagline || '') + '</span>' +
                '</span>' +
                '<span class="chev">' + ICON_CHEV + '</span>' +
            '</a>' +
            downloadLink(app, false) +
            (app.fileName ? '<p class="card-hint">' + esc(app.size || '') + ' · أندرويد ' + esc(app.android || '') + ' وأحدث</p>' : '') +
        '</article>';
    }

    function profile() {
        var site = data.site;
        var apps = visibleApps();
        return '<nav class="topbar"><a class="brand-mark" href="#/" aria-label="الرئيسية"><span class="brand-symbol">A</span><span>AMR <b>APPS</b></span></a><a class="top-link" href="#apps">استكشف التطبيقات <span>↙</span></a></nav>' +
            '<section class="hero"><div class="hero-copy"><span class="eyebrow"><i></i> مساحة المطور الرسمية</span>' +
            '<h1>أفكار ذكية.<br><em>تطبيقات</em> تصنع الفرق.</h1>' +
            '<p>' + esc(site.intro || 'اكتشف مجموعة من تطبيقات أندرويد المصممة لتسهيل يومك.') + '</p>' +
            '<div class="hero-actions"><a class="hero-cta" href="#apps">استكشف التطبيقات <span>←</span></a><span class="hero-note">صناعة مستقلة بواسطة ' + esc(site.name || 'عمرو') + '</span></div></div>' +
            '<div class="hero-art"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="hero-glow"></div><div class="hero-device"><div class="device-top"><span></span><span></span></div><div class="device-logo">A<span>.</span></div><div class="device-caption">IDEAS IN<br>YOUR HAND</div><div class="device-bars"><i></i><i></i><i></i></div></div><span class="float-chip chip-one">✦ ابتكار مستمر</span><span class="float-chip chip-two">ANDROID / APPS</span></div></section>' +
            '<section class="trust-row"><div><b>' + apps.length + '</b><span>تطبيقات متاحة</span></div><div><b>100%</b><span>تطوير مستقل</span></div><div><b>∞</b><span>أفكار جديدة</span></div></section>' +
            '<section class="catalog" id="apps"><div class="catalog-heading"><div><span class="eyebrow">المكتبة الرقمية</span><h2 class="section-title">اكتشف تطبيقاتنا</h2><p>أدوات عملية وتجارب رقمية في مكان واحد.</p></div><span class="catalog-count">' + apps.length + ' تطبيقات</span></div>' +
            '<label class="search-box"><span>⌕</span><input id="app-search" type="search" placeholder="ابحث عن تطبيق بالاسم أو الوظيفة..." autocomplete="off"><kbd>بحث</kbd></label>' +
            '<div class="cards" id="app-cards">' + apps.map(card).join('') + '</div><p class="no-results" id="no-results" hidden>مفيش تطبيق مطابق لبحثك. جرّب كلمة تانية.</p></section>' +
            '<section class="install-panel"><div class="install-icon">↓</div><div><span class="eyebrow">ابدأ في دقائق</span><h2>تثبيت بسيط، واستخدام أسهل.</h2><p>اختار التطبيق المناسب ليك واتبع خطوات التثبيت الظاهرة في صفحة التفاصيل.</p></div></section>' +
            '<footer class="site-footer"><a class="brand-mark" href="#/"><span class="brand-symbol">A</span><span>AMR <b>APPS</b></span></a><span>صُنع بشغف في مصر <b>✦</b></span><span>© ' + new Date().getFullYear() + ' AMR APPS</span></footer>';
    }

    function facts(app) {
        var rows = [
            ['الإصدار', app.version],
            ['حجم الملف', app.size],
            ['أقل إصدار أندرويد', app.android ? 'أندرويد ' + app.android + ' وأحدث' : ''],
            ['الأذونات', app.permissions],
            ['الإنترنت', app.network],
            ['اسم الملف', app.fileName]
        ].filter(function (r) { return r[1]; });
        return '<dl class="facts">' + rows.map(function (r) {
            return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
        }).join('') + '</dl>';
    }

    function showcase(app) {
        var s = app.showcase;
        if (!s || !s.src) return '';
        var src = absolute(s.src);
        return '<section class="card block"><h2 class="block-title">' + esc(s.title || 'نظرة على التطبيق') + '</h2>' +
            '<figure class="shot">' +
            '<a class="shot-link" href="' + esc(src) + '" target="_blank" rel="noopener"><img src="' + esc(src) + '" alt="' + esc(s.alt || app.name) + '" loading="lazy" /></a>' +
            (s.caption ? '<figcaption>' + esc(s.caption) + '</figcaption>' : '') +
            '<figcaption class="shot-hint">اضغط على الصورة تفتح بحجمها الكامل.</figcaption>' +
            '</figure></section>';
    }

    function shots(app) {
        var list = (app.screenshots || []).filter(function (s) { return s && s.src; });
        if (!list.length) {
            return '<section class="card block"><h2 class="block-title">من التطبيق</h2>' +
                '<p class="empty">لسه مفيش لقطات شاشة. هتتضاف هنا أول ما تتوفر.</p></section>';
        }
        var body = list.map(function (s) {
            return '<figure class="shot' + (s.portrait ? ' is-portrait' : '') + '"><img src="' + esc(absolute(s.src)) + '" alt="' + esc(s.caption || app.name) + '" loading="lazy" />' +
                (s.caption ? '<figcaption>' + esc(s.caption) + '</figcaption>' : '') + '</figure>';
        }).join('');
        return '<section class="card block"><h2 class="block-title">من التطبيق</h2><div class="shots">' + body + '</div></section>';
    }

    function appPage(app) {
        var paras = (app.description || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
        var note = app.note && app.note.title
            ? '<section class="card block"><div class="note"><h3>' + esc(app.note.title) + '</h3><p>' + esc(app.note.body || '') + '</p></div></section>'
            : '';
        return '<a class="back" href="#/">' + ICON_BACK + '<span>كل التطبيقات</span></a>' +
            '<header class="app-hero">' + appIcon(app, true) +
                '<h1 class="app-name">' + esc(app.name) + '</h1>' +
                '<p class="app-tagline">' + esc(app.tagline || '') + '</p>' +
                (app.badge ? '<span class="badge">' + esc(app.badge) + '</span>' : '') +
            '</header>' +
            downloadCard(app) +
            '<p class="card-hint">' + esc(app.size || '') + ' · الإصدار ' + esc(app.version || '') + '</p>' +
            '<section class="card block"><h2 class="block-title">معلومات</h2>' + facts(app) + '</section>' +
            (paras ? '<section class="card block"><h2 class="block-title">عن التطبيق</h2><div class="paras">' + paras + '</div></section>' : '') +
            note +
            showcase(app) +
            shots(app) +
            steps() +
            foot();
    }

    function render() {
        var id = decodeURIComponent(location.hash.replace(/^#\/?/, '')).trim();
        var app = id ? visibleApps().filter(function (a) { return a.id === id; })[0] : null;
        root.innerHTML = app ? appPage(app) : profile();
        document.title = app ? app.name + ' — ' + (data.site.name || baseTitle) : baseTitle;
        window.scrollTo(0, 0);
        trackPage(app ? '/app/' + app.id : '/');
    }

    document.addEventListener('input', function (event) {
        if (!event.target || event.target.id !== 'app-search') return;
        var query = event.target.value.trim().toLocaleLowerCase('ar');
        var cards = document.querySelectorAll('#app-cards [data-app]');
        var shown = 0;
        Array.prototype.forEach.call(cards, function (item) {
            var match = item.textContent.toLocaleLowerCase('ar').indexOf(query) !== -1;
            item.hidden = !match;
            if (match) shown++;
        });
        var empty = document.getElementById('no-results');
        if (empty) empty.hidden = shown !== 0;
    });

    // كل دوسة على زر التحميل بتتسجل قبل ما الملف ينزل.
    document.addEventListener('click', function (event) {
        var node = event.target;
        if (!node || !node.closest) return;
        var link = node.closest('a.download, a.download-card');
        if (!link) return;
        var holder = link.closest('[data-app]');
        var id = holder ? holder.getAttribute('data-app') : '';
        if (!id) id = decodeURIComponent(location.hash.replace(/^#\/?/, '')).trim();
        if (id) trackEvent('dl-' + id);
    });

    fetch('apps.json', { cache: 'no-store' })
        .then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
        })
        .then(function (json) {
            data = json;
            if (!data.site) data.site = {};
            if (!Array.isArray(data.apps)) data.apps = [];
            applyTheme();
            render();
            trackVisitor();
            window.addEventListener('hashchange', render);
        })
        .catch(function () {
            root.innerHTML = '<p class="error">الموقع لسه بيتجهّز. جرّب تحديث الصفحة بعد دقيقة.</p>';
        });
})();

// أي دوسة على الكارت نفسه تفتح صفحة التطبيق، وأي دوسة على لينك جوه الكارت (زي زر التحميل) تفضل زي ما هي.
document.addEventListener('click', function (event) {
    var node = event.target;
    if (!node || !node.closest) return;
    var card = node.closest('.card[data-app]');
    if (!card) return;
    if (node.closest('a')) return;
    location.hash = '#/' + encodeURIComponent(card.getAttribute('data-app'));
});
