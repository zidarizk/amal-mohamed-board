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

  var PAPER = 'M88,470 C88,300 300,150 620,86 C940,150 1152,300 1152,470 L1152,1610 Q1152,1662 1100,1662 L140,1662 Q88,1662 88,1610 Z';
  var PAPER_IN = 'M106,478 C106,318 312,172 620,110 C928,172 1134,318 1134,478 L1134,1602 Q1134,1644 1092,1644 L148,1644 Q106,1644 106,1602 Z';
  var FRAME_OUT = 'M104,1004 L104,700 C104,556 188,480 312,454 C436,480 520,556 520,700 L520,1004 Z';
  var FRAME_IN = 'M128,986 L128,706 C128,574 204,502 312,478 C420,502 496,574 496,706 L496,986 Z';
  var AR = "Amiri,'Traditional Arabic','Noto Naskh Arabic','Arabic Typesetting',serif";
  var AR_CSS = 'Amiri, "Traditional Arabic", "Noto Naskh Arabic", "Arabic Typesetting", serif';

  /* ===== زخرفة هندسية (نجوم متشابكة) ===== */
  function defs() {
    return '' +
      '<defs>' +
      '<pattern id="geo" width="140" height="140" patternUnits="userSpaceOnUse">' +
      '<g fill="none" stroke="' + GOLD + '" stroke-width="2.4" opacity="0.75">' +
      '<rect x="35" y="35" width="70" height="70"/>' +
      '<rect x="35" y="35" width="70" height="70" transform="rotate(45 70 70)"/>' +
      '<circle cx="70" cy="70" r="18"/>' +
      '<path d="M0 0 L35 35 M140 0 L105 35 M0 140 L35 105 M140 140 L105 105"/>' +
      '<path d="M70 0 L70 16 M70 124 L70 140 M0 70 L16 70 M124 70 L140 70"/>' +
      '</g></pattern>' +
      '<linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#faf0d6"/><stop offset="0.45" stop-color="#f4e6c6"/><stop offset="1" stop-color="#eedcb4"/>' +
      '</linearGradient>' +
      '<clipPath id="photoClip"><path d="' + FRAME_IN + '"/></clipPath>' +
      '</defs>';
  }

  /* ===== مسجد في أسفل الشهادة ===== */
  function mosque(x, y, s, color, gold) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<g fill="' + color + '" stroke="' + gold + '" stroke-width="2">' +
      '<rect x="-250" y="-8" width="500" height="10" rx="4"/>' +
      '<rect x="-120" y="-88" width="240" height="80"/>' +
      '<path d="M-96 -88 A96 96 0 0 1 96 -88 Z"/>' +
      '<rect x="-198" y="-58" width="54" height="50"/>' +
      '<path d="M-198 -58 A27 27 0 0 1 -144 -58 Z"/>' +
      '<rect x="144" y="-58" width="54" height="50"/>' +
      '<path d="M144 -58 A27 27 0 0 1 198 -58 Z"/>' +
      '<rect x="-208" y="-146" width="20" height="88" rx="6"/>' +
      '<path d="M-208 -146 A10 13 0 0 1 -188 -146 Z"/>' +
      '<rect x="188" y="-146" width="20" height="88" rx="6"/>' +
      '<path d="M188 -146 A10 13 0 0 1 208 -146 Z"/>' +
      '</g>' +
      '<g stroke="' + gold + '" stroke-width="4" fill="none">' +
      '<path d="M0 -184 L0 -200"/><circle cx="0" cy="-207" r="6" fill="' + gold + '" stroke="none"/>' +
      '<path d="M-198 -166 L-198 -180 M198 -166 L198 -180"/>' +
      '</g>' +
      '</g>';
  }

  /* ===== الشهادة ===== */
  var MC = null;
  function textW(t, fs, weight) {
    try {
      if (!MC) MC = document.createElement('canvas').getContext('2d');
      MC.font = (weight || '') + ' ' + fs + 'px ' + AR_CSS;
      return MC.measureText(String(t)).width;
    } catch (e) {
      return String(t).length * fs * 0.44;
    }
  }
  /* يقيس عرض النص الحقيقي ويصغّر الخط لحد ما يدخل في المساحة */
  function fitFs(txt, maxW, base, weight) {
    var fs = base;
    while (fs > 16 && textW(txt, fs, weight) > maxW) fs -= 2;
    return fs;
  }

  function buildSVG(st) {
    var dt = todayDates();
    var name = (st.name || 'اسم الطالب').trim();
    var parts = (st.parts || 'الجزء').trim();

    var photo = st.img
      ? '<image href="' + st.img + '" x="128" y="478" width="368" height="508" preserveAspectRatio="xMidYMid slice" clip-path="url(#photoClip)"/>'
      : '<g clip-path="url(#photoClip)"><rect x="128" y="478" width="368" height="508" fill="#e6d8b6"/>' +
        '<text x="312" y="700" text-anchor="middle" font-size="30" fill="#9c8b62" font-family="' + AR + '">صورة الطالب</text></g>';

    var s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">');
    s.push(defs());

    /* الإطار الأخضر بالزخرفة */
    s.push('<rect width="' + W + '" height="' + H + '" fill="' + GREEN2 + '"/>');
    s.push('<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#geo)"/>');
    s.push('<rect x="8" y="8" width="' + (W - 16) + '" height="' + (H - 16) + '" fill="none" stroke="' + GOLD + '" stroke-width="6"/>');
    s.push('<rect x="74" y="74" width="' + (W - 148) + '" height="' + (H - 148) + '" fill="none" stroke="' + GOLD + '" stroke-width="3"/>');

    /* الورقة الكريمي بشكل قوس */
    s.push('<path d="' + PAPER + '" fill="url(#paper)" stroke="' + GOLD + '" stroke-width="9"/>');
    s.push('<path d="' + PAPER_IN + '" fill="none" stroke="' + GOLD + '" stroke-width="2.5" opacity="0.85"/>');
    s.push('<g fill="' + GOLD + '"><circle cx="620" cy="72" r="11"/><path d="M620 42 L620 60" stroke="' + GOLD + '" stroke-width="5"/></g>');

    /* البسملة والعنوان */
    s.push('<text x="620" y="238" text-anchor="middle" font-family="' + AR + '" font-size="54" fill="' + GREEN + '">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</text>');
    s.push('<text x="620" y="380" text-anchor="middle" font-family="' + AR + '" font-size="94" font-weight="700" fill="' + GREEN + '" stroke="' + GOLD_L + '" stroke-width="1.6" paint-order="stroke">شهادةُ تقديرٍ وتوفيق</text>');
    s.push('<path d="M420 418 Q620 440 820 418" fill="none" stroke="' + GOLD + '" stroke-width="4"/>');

    /* لوجو hope */
    s.push('<g transform="translate(1046,392)">' + mosque(0, 0, 0.14, GOLD, GOLD_L) +
      '<text x="0" y="50" text-anchor="middle" font-family="Verdana,Arial,sans-serif" font-size="34" font-weight="700" fill="' + GOLD + '">hope</text></g>');

    /* صورة الطالب داخل إطار مقوّس */
    s.push('<path d="' + FRAME_OUT + '" fill="' + GREEN2 + '" stroke="' + GOLD + '" stroke-width="7"/>');
    s.push(photo);
    s.push('<path d="' + FRAME_IN + '" fill="none" stroke="' + GOLD + '" stroke-width="4"/>');
    s.push('<rect x="152" y="900" width="320" height="60" rx="8" fill="' + CREAM + '" stroke="' + GOLD + '" stroke-width="3"/>');
    s.push('<text x="312" y="942" text-anchor="middle" font-family="' + AR + '" font-size="' + fitFs('الحافظ: ' + name, 292, 27) + '" fill="' + GREEN + '">الحافظ: ' + esc(name) + '</text>');

    /* عمود النص (يمين) */
    s.push('<text x="1112" y="500" text-anchor="end" font-family="' + AR + '" font-size="46" fill="#1d3a34">بسعادةٍ وفَخْرٍ، تُمنح هذه الشهادة</text>');
    s.push('<text x="1112" y="566" text-anchor="end" font-family="' + AR + '" font-size="46" fill="#1d3a34">للابن الفاضل:</text>');
    var nfs = fitFs(name, 548, 78, '700');
    s.push('<text x="1112" y="668" text-anchor="end" font-family="' + AR + '" font-size="' + nfs + '" font-weight="700" fill="' + GOLD + '" stroke="#8a6d12" stroke-width="0.5">' + esc(name) + '</text>');
    s.push('<text x="1112" y="742" text-anchor="end" font-family="' + AR + '" font-size="' + fitFs('تقديرًا واعتزازًا بهِمَّتِه العالية وسَعْيِه', 610, 40) + '" fill="#1d3a34">تقديرًا واعتزازًا بهِمَّتِه العالية وسَعْيِه</text>');
    s.push('<text x="1112" y="798" text-anchor="end" font-family="' + AR + '" font-size="' + fitFs('الدَّؤُوبِ في حفظ ' + parts, 610, 40) + '" fill="#1d3a34">الدَّؤُوبِ في حفظ ' + esc(parts) + '</text>');
    s.push('<text x="1112" y="880" text-anchor="end" font-family="' + AR + '" font-size="46" fill="#1d3a34">وقد أَتَمَّ بفَضْلِ الله وتوفيقه حِفْظ:</text>');
    s.push('<text x="1112" y="1000" text-anchor="end" font-family="' + AR + '" font-size="' + fitFs(parts, 600, 96, '700') + '" font-weight="700" fill="' + GREEN + '">' + esc(parts) + '</text>');
    s.push('<text x="1112" y="1064" text-anchor="end" font-family="' + AR + '" font-size="46" fill="#1d3a34">مِنَ القُرْآنِ الكَرِيم</text>');

    /* الدعاء */
    s.push('<text x="620" y="1160" text-anchor="middle" font-family="' + AR + '" font-size="' + fitFs('سائلين المَوْلَى عزَّ وجَلَّ أن يَجْعَلَهُ نُورًا في قَلْبِه وذُخْرًا لَهُ ولِوَالِدَيْه', 950, 42) + '" fill="#1d3a34">سائلين المَوْلَى عزَّ وجَلَّ أن يَجْعَلَهُ نُورًا في قَلْبِه وذُخْرًا لَهُ ولِوَالِدَيْه</text>');

    /* التاريخ والتوقيع */
    s.push('<text x="1112" y="1290" text-anchor="end" font-family="' + AR + '" font-size="40" fill="#1d3a34">تاريخ اليوم: ' + dt.g + '</text>');
    if (dt.h) s.push('<text x="1112" y="1346" text-anchor="end" font-family="' + AR + '" font-size="34" fill="#4a6b63">' + dt.h + ' هـ</text>');
    s.push('<text x="164" y="1290" text-anchor="start" font-family="' + AR + '" font-size="44" fill="#1d3a34">المعلمة / آمال محمد</text>');
    s.push('<text x="164" y="1346" text-anchor="start" font-family="' + AR + '" font-size="32" fill="#4a6b63">(خادمة القرآن الكريم)</text>');

    /* المسجد */
    s.push(mosque(620, 1560, 0.95, GREEN, GOLD));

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
