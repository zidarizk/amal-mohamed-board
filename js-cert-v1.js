/* js-cert-v1.js — مولّد شهادات التقدير (كل حاجة في المتصفح، مفيش أي رفع على سيرفر)
   الشكل مبني على تصميم المستخدم: إطار أخضر غامق بزخارف ذهبية، قوس فوق، صورة الطالب في إطار مقوّس،
   الاسم بالدهبي، والأجزاء بخط كبير. التصدير: صورة PNG + ملف PDF مقاس A4. */
(function () {
  'use strict';

  var D = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  var el = function (id) { return document.getElementById(id); };

  var GREEN = '#123f3a', GREEN2 = '#0d322e', GOLD = '#c9a227', GOLD_L = '#e6c766', CREAM = '#f3e4c2';
  var W = 1240, H = 1754; /* A4 بنسبة 210×297 */

  var ST = { name: '', parts: '', img: null };

  /* ===== التواريخ ===== */
  function todayDates() {
    var now = new Date();
    var g = D(String(now.getDate()).padStart(2, '0')) + ' / ' + D(String(now.getMonth() + 1).padStart(2, '0')) + ' / ' + D(now.getFullYear());
    var h = '';
    try {
      h = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);
    } catch (e) {
      try { h = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(now); } catch (e2) { h = ''; }
    }
    return { g: g, h: h };
  }

  /* ===== زخرفة هندسية (نمط متكرر) ===== */
  function defs() {
    return '' +
      '<defs>' +
      '<pattern id="geo" width="120" height="120" patternUnits="userSpaceOnUse">' +
      '<g fill="none" stroke="' + GOLD + '" stroke-width="2.2" opacity="0.85">' +
      '<path d="M60 6 L114 60 L60 114 L6 60 Z"/>' +
      '<path d="M60 24 L96 60 L60 96 L24 60 Z"/>' +
      '<circle cx="60" cy="60" r="13"/>' +
      '<path d="M0 0 L24 24 M120 0 L96 24 M0 120 L24 96 M120 120 L96 96"/>' +
      '</g></pattern>' +
      '<linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#f7ebcd"/><stop offset="0.5" stop-color="' + CREAM + '"/><stop offset="1" stop-color="#efdcb4"/>' +
      '</linearGradient>' +
      '<clipPath id="archClip"><path d="M120 900 L120 700 A360 360 0 0 1 840 700 L840 900 Z"/></clipPath>' +
      '<clipPath id="photoClip"><path d="M215 780 L215 620 A145 145 0 0 1 505 620 L505 780 Z"/></clipPath>' +
      '</defs>';
  }

  function mosque(x, y, s, color) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')" fill="' + color + '">' +
      '<rect x="-60" y="-6" width="120" height="8" rx="3"/>' +
      '<path d="M-46 -6 L-46 -46 Q-46 -70 -22 -70 L22 -70 Q46 -70 46 -46 L46 -6 Z"/>' +
      '<path d="M0 -70 Q-16 -92 0 -112 Q16 -92 0 -70 Z"/>' +
      '<rect x="-70" y="-46" width="12" height="40" rx="5"/><rect x="58" y="-46" width="12" height="40" rx="5"/>' +
      '<path d="M0 -112 L0 -124" stroke="' + color + '" stroke-width="4"/>' +
      '</g>';
  }

  /* ===== الشهادة ===== */
  function fitFs(txt, maxW, base) {
    var n = Math.max(6, String(txt || '').length);
    return Math.min(base, Math.max(20, Math.round(maxW / (0.42 * n))));
  }

  function buildSVG(st) {
    var dt = todayDates();
    var name = (st.name || 'اسم الطالب').trim();
    var parts = (st.parts || 'الجزء').trim();
    var photo = st.img
      ? '<image href="' + st.img + '" x="180" y="500" width="360" height="360" preserveAspectRatio="xMidYMid slice" clip-path="url(#photoClip)"/>'
      : '<g clip-path="url(#photoClip)"><rect x="180" y="500" width="360" height="360" fill="#e2d3ad"/>' +
        '<text x="360" y="700" text-anchor="middle" font-size="26" fill="#9c8b62" font-family="Traditional Arabic,serif">صورة الطالب</text></g>';

    var s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">');
    s.push(defs());
    /* الإطار الخارجي */
    s.push('<rect width="' + W + '" height="' + H + '" fill="' + GREEN2 + '"/>');
    s.push('<rect x="14" y="14" width="' + (W - 28) + '" height="' + (H - 28) + '" fill="url(#geo)" opacity="0.9"/>');
    s.push('<rect x="14" y="14" width="' + (W - 28) + '" height="' + (H - 28) + '" fill="none" stroke="' + GOLD + '" stroke-width="10"/>');
    s.push('<rect x="46" y="46" width="' + (W - 92) + '" height="' + (H - 92) + '" fill="' + GREEN + '" stroke="' + GOLD + '" stroke-width="4"/>');
    /* الورقة الكريمي */
    s.push('<path d="M100 300 Q100 150 300 130 L940 130 Q1140 150 1140 300 L1140 1560 Q1140 1650 1040 1650 L200 1650 Q100 1650 100 1560 Z" fill="url(#paper)" stroke="' + GOLD + '" stroke-width="8"/>');
    s.push('<path d="M118 310 Q118 168 305 148 L935 148 Q1122 168 1122 310 L1122 1548 Q1122 1632 1032 1632 L208 1632 Q118 1632 118 1548 Z" fill="none" stroke="' + GOLD + '" stroke-width="2.5" opacity="0.8"/>');

    /* القوس العلوي */
    s.push('<path d="M120 900 L120 700 A360 360 0 0 1 840 700 L840 900" fill="none" stroke="' + GOLD + '" stroke-width="5" opacity="0.55"/>');

    /* البسملة والعنوان */
    s.push('<text x="620" y="300" text-anchor="middle" font-family="Amiri Quran,Amiri,Traditional Arabic,serif" font-size="54" fill="' + GREEN + '">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</text>');
    s.push('<text x="620" y="430" text-anchor="middle" font-family="Amiri Quran,Amiri,Traditional Arabic,serif" font-size="86" font-weight="700" fill="' + GREEN + '">شهادةُ تقديرٍ وتوفيق</text>');
    s.push('<rect x="430" y="465" width="380" height="6" rx="3" fill="' + GOLD + '"/>');

    /* اللوجو */
    s.push('<g transform="translate(1000,530)">' + mosque(0, 0, 0.42, GOLD) +
      '<text x="0" y="52" text-anchor="middle" font-family="Verdana,Arial,sans-serif" font-size="40" font-weight="700" fill="' + GOLD + '">hope</text></g>');

    /* صورة الطالب + شريط الاسم */
    s.push(photo);
    s.push('<path d="M215 780 L215 620 A145 145 0 0 1 505 620 L505 780" fill="none" stroke="' + GREEN + '" stroke-width="10"/>');
    s.push('<path d="M215 780 L215 620 A145 145 0 0 1 505 620 L505 780" fill="none" stroke="' + GOLD + '" stroke-width="3"/>');

    /* النص الأساسي */
    s.push('<text x="1100" y="640" text-anchor="end" font-family="Traditional Arabic,Amiri,serif" font-size="46" fill="#1d3a34">بسعادةٍ وفخرٍ، تُمنح هذه الشهادة</text>');
    s.push('<text x="1100" y="705" text-anchor="end" font-family="Traditional Arabic,Amiri,serif" font-size="46" fill="#1d3a34">للابن الفاضل:</text>');
    var nfs = Math.min(74, Math.max(38, Math.round(560 / (0.56 * Math.max(6, name.length)))));
  s.push('<text x="1100" y="810" text-anchor="end" font-family="Traditional Arabic,Amiri,serif" font-size="' + nfs + '" font-weight="700" fill="' + GOLD + '" stroke="#8a6d12" stroke-width="0.6">' + esc(name) + '</text>');

    s.push('<text x="1100" y="900" text-anchor="end" font-family="Traditional Arabic,Amiri,serif" font-size="' + fitFs('تقديرًا واعتزازًا بهِمَّتِه العالية وسَعْيِه الدَّؤوب في حفظ ' + parts, 930, 40) + '" fill="#1d3a34">تقديرًا واعتزازًا بهِمَّتِه العالية وسَعْيِه الدَّؤوب في حفظ ' + esc(parts) + '</text>');
    s.push('<text x="1100" y="985" text-anchor="end" font-family="Traditional Arabic,Amiri,serif" font-size="42" fill="#1d3a34">وقد أتَمَّ بفضل الله وتوفيقه حفظ:</text>');
    s.push('<text x="1100" y="1105" text-anchor="end" font-family="Amiri Quran,Amiri,Traditional Arabic,serif" font-size="96" font-weight="700" fill="' + GREEN + '">' + esc(parts) + '</text>');
    s.push('<text x="1100" y="1170" text-anchor="end" font-family="Traditional Arabic,Amiri,serif" font-size="44" fill="#1d3a34">من القرآن الكريم</text>');

    /* الدعاء */
    s.push('<text x="620" y="1290" text-anchor="middle" font-family="Traditional Arabic,Amiri,serif" font-size="' + fitFs('سائلين المولى عزَّ وجلَّ أن يجعله نورًا في قلبه وذُخْرًا لَهُ ولِوالِدَيْه', 940, 40) + '" fill="#1d3a34">سائلين المولى عزَّ وجلَّ أن يجعله نورًا في قلبه وذُخْرًا لَهُ ولِوالِدَيْه</text>');

    /* التاريخ والتوقيع */
    s.push('<text x="1100" y="1420" text-anchor="end" font-family="Traditional Arabic,Amiri,serif" font-size="36" fill="#1d3a34">تاريخ اليوم: ' + dt.g + '</text>');
    if (dt.h) s.push('<text x="1100" y="1470" text-anchor="end" font-family="Traditional Arabic,Amiri,serif" font-size="32" fill="#4a6b63">' + dt.h + ' هـ</text>');
    s.push('<text x="200" y="1420" text-anchor="start" font-family="Traditional Arabic,Amiri,serif" font-size="40" fill="#1d3a34">المعلمة / آمال محمد</text>');
    s.push('<text x="200" y="1470" text-anchor="start" font-family="Traditional Arabic,Amiri,serif" font-size="30" fill="#4a6b63">(خادمة القرآن الكريم)</text>');

    /* مسجد تحت */
    s.push(mosque(620, 1580, 0.9, GOLD));
    s.push('</svg>');
    return s.join('');
  }

  function esc(t) {
    return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ===== SVG → PNG ===== */
  function svgToPng(svg, scale, cb) {
    var blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var im = new Image();
    im.onload = function () {
      var cv = document.createElement('canvas');
      cv.width = W * scale; cv.height = H * scale;
      var ctx = cv.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(im, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      cb(cv);
    };
    im.onerror = function () { URL.revokeObjectURL(url); cb(null); };
    im.src = url;
  }

  /* ===== PDF من صورة JPEG (A4) ===== */
  function makePDF(jpegDataUrl, wPt, hPt, iw, ih) {
    var b64 = jpegDataUrl.split(',')[1];
    var bin = atob(b64);
    var img = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) img[i] = bin.charCodeAt(i);
    /* أبعاد الصورة الحقيقية من ترويسة الـ JPEG */
    (function () {
      for (var k = 2; k < bin.length - 9; k++) {
        if (bin.charCodeAt(k) !== 0xFF) continue;
        var m = bin.charCodeAt(k + 1);
        if (m === 0xC0 || m === 0xC1 || m === 0xC2) {
          ih = (bin.charCodeAt(k + 5) << 8) | bin.charCodeAt(k + 6);
          iw = (bin.charCodeAt(k + 7) << 8) | bin.charCodeAt(k + 8);
          return;
        }
        if (m === 0xD8 || m === 0xD9) continue;
        k += 1 + ((bin.charCodeAt(k + 2) << 8) | bin.charCodeAt(k + 3));
      }
    })();
    var enc = new TextEncoder();
    var parts = [], offsets = [], pos = 0;
    function push(x) { var b = (typeof x === 'string') ? enc.encode(x) : x; parts.push(b); pos += b.length; }
    function obj(n, body) { offsets[n] = pos; push(n + ' 0 obj\n'); push(body); push('\nendobj\n'); }
    push('%PDF-1.4\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + wPt + ' ' + hPt + '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    offsets[4] = pos;
    push('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + iw + ' /Height ' + ih +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + img.length + ' >>\nstream\n');
    push(img);
    push('\nendstream\nendobj\n');
    var content = 'q ' + wPt + ' 0 0 ' + hPt + ' 0 0 cm /Im0 Do Q';
    obj(5, '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream');
    var xref = pos;
    push('xref\n0 6\n0000000000 65535 f \n');
    for (var k = 1; k <= 5; k++) push(('0000000000' + offsets[k]).slice(-10) + ' 00000 n \n');
    push('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  }

  function download(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }

  /* ===== الواجهة ===== */
  var CSS = ''
    + '.cert-ovl{position:fixed;inset:0;z-index:440;display:none;background:rgba(30,42,38,.6);padding:12px;'
    + 'padding-top:calc(12px + env(safe-area-inset-top));padding-bottom:calc(12px + env(safe-area-inset-bottom))}'
    + '.cert-ovl.on{display:flex;align-items:stretch;justify-content:center}'
    + '.cert-sheet{width:min(1000px,100%);display:flex;flex-direction:column;overflow:hidden;border-radius:24px;'
    + 'box-shadow:0 24px 60px rgba(0,0,0,.3);background:linear-gradient(180deg,#fdf6e6,#f4e6cd)}'
    + '.cert-head{display:flex;align-items:center;gap:10px;padding:10px 14px;background:linear-gradient(135deg,#1f4d45,#2a6157);color:#fff}'
    + '.cert-head b{flex:1;font-size:19px;font-weight:800}'
    + '.cert-head small{display:block;font-size:12.5px;color:#d8ece6;font-weight:700}'
    + '.cert-x{width:38px;height:38px;border-radius:12px;cursor:pointer;background:rgba(255,255,255,.16);color:#fff;'
    + 'border:1px solid rgba(255,255,255,.35);font-size:19px;font-weight:800;font-family:inherit}'
    + '.cert-body{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px}'
    + '.cert-card{background:#fff;border:1px solid #dcefe8;border-radius:20px;padding:12px;box-shadow:0 10px 28px rgba(23,80,68,.1)}'
    + '.cert-card h4{margin:0 0 8px;font-size:15px;color:#17806c;font-weight:800}'
    + '.cert-body input[type=text]{width:100%;padding:11px 12px;border-radius:12px;border:2px solid #dcefe8;font-family:inherit;font-size:16px;font-weight:700}'
    + '.cert-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}'
    + '.cert-chip{padding:7px 12px;border-radius:999px;border:2px solid #f6cf6b;background:#fff7e2;color:#5a4210;'
    + 'font-family:inherit;font-weight:800;font-size:14px;cursor:pointer}'
    + '.cert-btns{display:flex;gap:8px;flex-wrap:wrap}'
    + '.cert-b{flex:1;min-width:140px;padding:12px;border-radius:14px;border:0;cursor:pointer;font-family:inherit;font-weight:800;font-size:16px}'
    + '.cert-b.main{background:linear-gradient(135deg,#2fb59a,#17806c);color:#fff}'
    + '.cert-b.gold{background:linear-gradient(135deg,#f6cf6b,#e3a92c);color:#4a3405}'
    + '.cert-b.ghost{background:#e4f6f1;color:#17806c;border:2px solid #bfe9dd}'
    + '.cert-prev{width:100%;border-radius:14px;border:1px solid #dcefe8;background:#fff;overflow:hidden}'
    + '.cert-prev img{display:block;width:100%;height:auto}'
    + '.cert-note{font-size:12.5px;color:#6a817d;font-weight:700;line-height:1.6}'
    + '@media(max-width:720px){.cert-ovl{padding:0}.cert-sheet{border-radius:0;width:100%}}';

  function styleOnce() {
    if (el('certStyle')) return;
    var s = document.createElement('style'); s.id = 'certStyle'; s.textContent = CSS; document.head.appendChild(s);
  }

  function ensure() {
    if (el('certOv')) return;
    styleOnce();
    var ov = document.createElement('div');
    ov.className = 'cert-ovl'; ov.id = 'certOv';
    ov.innerHTML = '<div class="cert-sheet">' +
      '<div class="cert-head"><div style="flex:1"><b>الشهادات</b><small>شهادة تقدير جاهزة للطباعة — كل حاجة في المتصفح</small></div>' +
      '<button class="cert-x" id="certX" type="button">✕</button></div>' +
      '<div class="cert-body">' +
        '<div class="cert-card"><h4>اسم الطالب</h4>' +
          '<input type="text" id="certName" placeholder="اكتب اسم الطالب" autocomplete="off">' +
        '</div>' +
        '<div class="cert-card"><h4>الأجزاء اللي حفظها</h4>' +
          '<input type="text" id="certParts" placeholder="مثال: جزء عمّ وتبارك">' +
          '<div class="cert-chips" id="certChips"></div>' +
        '</div>' +
        '<div class="cert-card"><h4>صورة الطالب</h4>' +
          '<input type="file" id="certPhoto" accept="image/*">' +
          '<div class="cert-note" style="margin-top:6px">الصورة بتفضل على جهازك — مفيش أي رفع على أي سيرفر.</div>' +
        '</div>' +
        '<div class="cert-btns">' +
          '<button class="cert-b main" id="certMake" type="button">اعمل الشهادة</button>' +
          '<button class="cert-b gold" id="certPdf" type="button" disabled>تحميل PDF (A4)</button>' +
          '<button class="cert-b ghost" id="certPng" type="button" disabled>تحميل صورة</button>' +
        '</div>' +
        '<div class="cert-prev" id="certPrev"><div class="cert-note" style="padding:14px">اكتب الاسم واختار الصورة واضغط «اعمل الشهادة».</div></div>' +
      '</div></div>';
    document.body.appendChild(ov);
    el('certX').addEventListener('click', function () { ov.classList.remove('on'); });
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.classList.remove('on'); });

    var chips = ['جزء عمّ', 'جزء تبارك', 'جزء قد سمع', 'جزء الذاريات', 'جزء الأحقاف', 'الفاتحة'];
    el('certChips').innerHTML = chips.map(function (c) { return '<button class="cert-chip" type="button" data-c="' + c + '">' + c + '</button>'; }).join('');
    var cb = el('certChips').querySelectorAll('.cert-chip');
    for (var i = 0; i < cb.length; i++) {
      cb[i].addEventListener('click', function () {
        var v = el('certParts').value.trim();
        var c = this.getAttribute('data-c');
        el('certParts').value = v ? (v.indexOf(c) >= 0 ? v : v + ' و' + c) : c;
        this.classList.toggle('on');
      });
    }
    el('certPhoto').addEventListener('change', function () {
      var f = this.files && this.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () { ST.img = r.result; };
      r.readAsDataURL(f);
    });
    el('certMake').addEventListener('click', render);
    el('certPdf').addEventListener('click', exportPdf);
    el('certPng').addEventListener('click', exportPng);
  }

  var LAST = null;

  function render() {
    ST.name = el('certName').value.trim();
    ST.parts = el('certParts').value.trim();
    if (!ST.name) { el('certName').focus(); return; }
    var svg = buildSVG(ST);
    svgToPng(svg, 1.4, function (cv) {
      if (!cv) { el('certPrev').innerHTML = '<div class="cert-note" style="padding:14px">حصلت مشكلة في الرسم. جرّب تاني.</div>'; return; }
      LAST = cv;
      el('certPrev').innerHTML = '<img alt="معاينة الشهادة" src="' + cv.toDataURL('image/png') + '">';
      el('certPdf').disabled = false; el('certPng').disabled = false;
    });
  }

  function exportPng() {
    if (!LAST) return;
    LAST.toBlob(function (b) { download(b, 'شهادة-' + (ST.name || 'طالب') + '.png'); }, 'image/png');
  }

  function exportPdf() {
    if (!LAST) return;
    var jpg = LAST.toDataURL('image/jpeg', 0.92);
    var blob = makePDF(jpg, 595.28, 841.89, LAST.width, LAST.height);
    download(blob, 'شهادة-' + (ST.name || 'طالب') + '.pdf');
  }

  function open() { ensure(); el('certOv').classList.add('on'); }

  /* ===== زر في صف الأقسام ===== */
  function addBtn() {
    var bar = document.querySelector('.topbar .inner');
    if (!bar) return;
    var row = bar.querySelector('#secbar') || bar;
    if (row.querySelector('#certBtn')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'certBtn'; b.className = 'sec-btn';
    b.innerHTML = '<span class="ico">🎓</span> الشهادات';
    b.addEventListener('click', open);
    row.appendChild(b);
  }
  function patch() {
    if (window.renderTeacher && !window.renderTeacher.__cert) {
      var rt = window.renderTeacher;
      window.renderTeacher = function (root) { rt(root); addBtn(); };
      window.renderTeacher.__cert = 1;
    }
    addBtn();
  }
  document.addEventListener('DOMContentLoaded', patch);
  patch(); setTimeout(patch, 400); setTimeout(patch, 1500);

  window.Cert = { open: open, buildSVG: buildSVG, dates: todayDates, set: function (o) { if (o) { if (o.name) ST.name = o.name; if (o.parts) ST.parts = o.parts; if (o.img) ST.img = o.img; } } };
})();
