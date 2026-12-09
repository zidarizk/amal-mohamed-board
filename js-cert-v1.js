/* js-cert-v1.js — مولّد شهادات التقدير (كل حاجة في المتصفح، مفيش أي رفع على سيرفر)
   الشكل مبني على تصميم المستخدم: إطار أخضر غامق بزخارف ذهبية، قوس فوق، صورة الطالب في إطار مقوّس،
   الاسم بالدهبي، والأجزاء بخط كبير. التصدير: صورة PNG + ملف PDF مقاس A4. */
(function () {
  'use strict';

  var D = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  var el = function (id) { return document.getElementById(id); };

  var GREEN = '#123f3a', GREEN2 = '#0d322e', GOLD = '#c9a227', GOLD_L = '#e6c766', CREAM = '#f3e4c2';

  var ST = { name: '', parts: '', img: null };
  var H_TOUCH = false;

  /* ===== الأجزاء: الجملة بتتبني من عدد الشرائح المختارة ===== */
  var SELECTED = [];
  var JUZ_NAMES = { '29': 'تبارك', '30': 'عمّ' };
  function chipIndex(c) {
    var m = /^جزء\s+([٠-٩0-9]+)$/.exec(c);
    if (m) return +m[1].replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
    return c === 'ربع القرآن' ? 31 : 32;
  }
  function chipShort(c) {
    var m = /^جزء\s+([٠-٩0-9]+)$/.exec(c);
    if (m) {
      var num = m[1].replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
      return JUZ_NAMES[num] || D(num);
    }
    return c;
  }
  function partsSentence() {
    var s = SELECTED.slice();
    if (!s.length) return '';
    if (s.length === 1) return /^جزء/.test(s[0]) ? ('جزء ' + chipShort(s[0])) : s[0];
    if (s.length === 2) return 'الأجزاء ' + chipShort(s[0]) + ' و' + chipShort(s[1]);
    return 'الأجزاء ' + s.map(chipShort).join('، ');
  }

  /* ===== التاريخ: افتراضي النهاردة + تعديل يدوي للاتنين ===== */
  function isoToday() {
    var n = new Date();
    return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
  }
  function isoToDate(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return new Date();
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(d.getTime()) ? new Date() : d;
  }
  function fmtG(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return '';
    return D(p[2]) + ' / ' + D(p[1]) + ' / ' + D(p[0]);
  }
  function hijriText(d) {
    var h = '';
    try {
      h = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (e) {
      try { h = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e2) { h = ''; }
    }
    h = String(h).replace(/\s*هـ\s*$/, '').trim();
    return h ? h + ' هـ' : '';
  }
  function syncHijri() {
    var g = el('certDateG');
    if (!g || H_TOUCH) return;
    el('certDateH').value = hijriText(isoToDate(g.value));
  }
  function resetDates() {
    var t = isoToday();
    H_TOUCH = false;
    el('certDateG').value = t;
    el('certDateH').value = hijriText(new Date());
  }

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

  /* ===== مقاسات الشهادة (نفس مقاس تصميم المستخدم ٨٦٤×١١٥٢) ===== */
  var W = 864, H = 1152;
  var AR = "Amiri,'Traditional Arabic','Noto Naskh Arabic','Arabic Typesetting',serif";
  var AR_CSS = 'Amiri, "Traditional Arabic", "Noto Naskh Arabic", "Arabic Typesetting", serif';
  var INK = '#1d3a34', GOLDT = '#9c7a12', HALO = '#f6e9c8';

  var PH = { x: 97, y: 352, w: 285, h: 328 };
  var PH_ARCH = 'M236,352L222,352L219,354L213,356L208,358L202,360L196,362L190,364L183,366L175,368L173,370L169,372L165,374L159,376L157,378L154,380L152,382L148,384L146,388L144,390L142,392L139,396L136,400L135,408L133,410L127,412L123,414L118,416L116,418L113,420L111,422L107,424L105,428L103,430L101,434L99,438L97,440L97,448L97,456L97,464L97,472L97,480L97,488L97,496L97,504L97,512L97,520L97,528L97,536L97,544L97,552L97,560L97,568L97,576L97,584L97,592L97,600L97,608L98,616L98,624L98,632L100,638L102,644L105,648L108,652L110,654L115,658L117,660L119,664L109,668L106,676L103,678L100,680L380,680L378,678L376,676L373,668L366,666L363,660L366,658L369,656L372,654L374,650L377,646L379,642L381,634L382,626L382,618L382,610L381,602L381,594L381,586L381,578L381,570L381,562L381,554L381,546L381,538L381,530L381,522L381,514L381,506L381,498L381,490L381,482L381,474L381,466L382,458L381,450L380,442L378,436L376,432L373,428L371,426L369,424L367,422L365,420L362,418L359,416L355,414L350,412L344,410L341,404L339,400L337,396L335,392L333,390L330,386L327,384L325,382L322,380L319,378L315,376L312,374L307,370L298,368L292,366L286,364L280,362L272,360L266,358L260,356L255,354L251,352Z';

  var BASE = (function () {
    try {
      var s = document.currentScript || document.querySelector('script[src*="js-cert-v1.js"]');
      if (s && s.src) return s.src.slice(0, s.src.lastIndexOf('/') + 1);
    } catch (e) {}
    return '';
  })();

  var BG = null, BG_ERR = false;
  function ensureBg(cb) {
    if (BG || BG_ERR) return cb();
    try {
      fetch(BASE + 'cert-bg.jpg').then(function (r) { return r.blob(); }).then(function (b) {
        var fr = new FileReader();
        fr.onload = function () { BG = fr.result; cb(); };
        fr.onerror = function () { BG_ERR = true; cb(); };
        fr.readAsDataURL(b);
      }).catch(function () { BG_ERR = true; cb(); });
    } catch (e) { BG_ERR = true; cb(); }
  }

  function esc(t) {
    return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ===== خط الاسم المزخرف ===== */
  var NFONT = '';
  /* ===== رسم النص كصورة: نفس الخط في القياس والرسم، وقص على حدود الحبر ===== */
  var FONT_STACK = '"Amiri","Amiri Quran","Noto Naskh Arabic","Traditional Arabic",serif';
  var NF_READY = false, NF_WAIT = [];
  function loadNameFont(cb) {
    if (NF_READY) return cb();
    NF_WAIT.push(cb);
    if (!document.fonts || !document.fonts.load) { NF_READY = true; var w0 = NF_WAIT; NF_WAIT = []; for (var k0 = 0; k0 < w0.length; k0++) w0[k0](); return; }
    Promise.all([
      document.fonts.load('700 64px "Amiri"'),
      document.fonts.load('400 64px "Amiri Quran"'),
      document.fonts.load('700 64px "Amiri Quran"')
    ]).then(function () { return document.fonts.ready; }).then(function () {
      NF_READY = true; var w = NF_WAIT; NF_WAIT = [];
      for (var k = 0; k < w.length; k++) { try { w[k](); } catch (e) {} }
    }).catch(function () {
      NF_READY = true; var w2 = NF_WAIT; NF_WAIT = [];
      for (var k2 = 0; k2 < w2.length; k2++) { try { w2[k2](); } catch (e) {} }
    });
  }

  /* نص → صورة مقصوصة على الحبر. بيرجّع base = مسافة القاعدة من أعلى الصورة */
  function renderText(text, maxW, baseFs, opt) {
    opt = opt || {};
    var weight = opt.weight || '700';
    var S = 3;
    var m0 = document.createElement('canvas').getContext('2d');
    var stack = opt.font || FONT_STACK;
    var setF = function (f) { return weight + ' ' + f + 'px ' + stack; };
    var meas = function (fs) { m0.font = setF(fs); return m0.measureText(text).width; };
    var fs = baseFs;
    while (fs > 11 && meas(fs) > maxW) fs -= 1;
    var adv = meas(fs);
    var pad = Math.ceil(fs * 0.75 * S);
    var cw = Math.ceil(adv * S) + pad * 2;
    var ch = Math.ceil(fs * 2.1 * S) + pad * 2;
    var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    var cx = cv.getContext('2d');
    cx.font = setF(fs * S);
    cx.direction = 'rtl'; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic';
    var baseline = pad + fs * S * 1.35;
    if (opt.gold) {
      var g = cx.createLinearGradient(0, baseline - fs * S, 0, baseline + fs * S * 0.25);
      g.addColorStop(0, '#efd489'); g.addColorStop(0.42, '#c9a227'); g.addColorStop(1, '#8a6a0d');
      cx.lineWidth = Math.max(1, fs * S * 0.05); cx.strokeStyle = '#7a5c0b'; cx.lineJoin = 'round';
      cx.strokeText(text, cw / 2, baseline);
      cx.fillStyle = g;
    } else { cx.fillStyle = opt.color || INK; }
    cx.fillText(text, cw / 2, baseline);
    var d = cx.getImageData(0, 0, cw, ch).data;
    var minX = cw, maxX = -1, minY = ch, maxY = -1;
    for (var y = 0; y < ch; y++) {
      for (var x = 0; x < cw; x++) {
        if (d[(y * cw + x) * 4 + 3] > 10) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < 0) return null;
    var m = Math.ceil(S * 1.6);
    minX = Math.max(0, minX - m); maxX = Math.min(cw - 1, maxX + m);
    minY = Math.max(0, minY - m); maxY = Math.min(ch - 1, maxY + m);
    var w2 = maxX - minX + 1, h2 = maxY - minY + 1;
    var out = document.createElement('canvas'); out.width = w2; out.height = h2;
    out.getContext('2d').drawImage(cv, minX, minY, w2, h2, 0, 0, w2, h2);
    return { url: out.toDataURL('image/png'), w: w2 / S, h: h2 / S, base: (baseline - minY) / S, fs: fs };
  }

  var MC = null;
  function textW(t, fs, weight) {
    try {
      if (!MC) MC = document.createElement('canvas').getContext('2d');
      MC.font = (weight || '') + ' ' + fs + 'px ' + AR_CSS;
      return MC.measureText(String(t)).width;
    } catch (e) { return String(t).length * fs * 0.44; }
  }
  /* القياس على الكانفس بيطلع أضيق من الرسم جوه الـ SVG، فبناخد هامش أمان */
  var WMUL = 1.28;
  function fitFs(txt, maxW, base, weight) {
    var fs = base;
    while (fs > 12 && textW(txt, fs, weight) * WMUL > maxW) fs -= 1;
    return fs;
  }

  function buildSVG(st) {
    var dt = todayDates();
    var name = (st.name || '').trim();
    var parts = (st.parts || '').trim();
    var s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">');
    s.push('<defs><clipPath id="phClip"><path d="' + PH_ARCH + '"/></clipPath>' +
      '<filter id="soft" x="-30%" y="-70%" width="160%" height="240%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '</defs>');

    if (BG) s.push('<image href="' + BG + '" x="0" y="0" width="' + W + '" height="' + H + '" preserveAspectRatio="none"/>');
    else s.push('<rect width="' + W + '" height="' + H + '" fill="#f6e9c8"/>');

    var fx = (st.fx == null ? 0.5 : st.fx), fy = (st.fy == null ? 0.42 : st.fy);
    if (st.img) {
      var iw = st.imgW || PH.w, ih = st.imgH || PH.h;
      var sc = Math.max(PH.w / iw, PH.h / ih);
      var dw = iw * sc, dh = ih * sc;
      var ix = PH.x + PH.w / 2 - fx * dw;
      var iy = PH.y + PH.h / 2 - fy * dh;
      s.push('<g clip-path="url(#phClip)"><image href="' + st.img + '" x="' + ix.toFixed(1) + '" y="' + iy.toFixed(1) +
        '" width="' + dw.toFixed(1) + '" height="' + dh.toFixed(1) + '" preserveAspectRatio="none"/></g>');
    }

    var halo = ' paint-order="stroke" stroke="' + HALO + '" stroke-width="9" stroke-linejoin="round"';

    /* مستطيل ناعم يغطي الكتابة المطبوعة في التصميم قبل ما نكتب فوقها */
    var soft = function (x, y, w, h, c) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + c + '" filter="url(#soft)"/>';
    };
    var put = function (img, left, baseY) {
      return '<image href="' + img.url + '" x="' + left.toFixed(1) + '" y="' + (baseY - img.base).toFixed(1) +
        '" width="' + img.w.toFixed(1) + '" height="' + img.h.toFixed(1) + '"/>';
    };

    /* ١) اسم الطالب — على السطر المنقّط تحت «للابن الفاضل» */
    if (st.nameImg) {
      s.push(put(st.nameImg, 620 - st.nameImg.w / 2, 470));
    } else {
      var nfs = fitFs(name || 'اسم الطالب', 360, 40, '700');
      s.push('<text x="620" y="468" text-anchor="middle" font-family="' + AR + '" font-size="' + nfs +
        '" font-weight="700" fill="' + GOLDT + '"' + halo + '>' + esc(name || 'اسم الطالب') + '</text>');
    }

    /* ٢) الاسم بعد كلمة «الحافظ:» المطبوعة */
    s.push(soft(106, 664, 268, 38, '#f4d292'));
    if (st.hafizImg) s.push(put(st.hafizImg, 240 - st.hafizImg.w / 2, 694));

    /* ٣) الأجزاء — على السطر المنقّط جوه الإطار */
    s.push(soft(446, 719, 352, 32, '#fce9b3'));
    if (st.partsImg) s.push(put(st.partsImg, 630 - st.partsImg.w / 2, 743));

    /* ٤) التاريخ الميلادي والهجري — مكان السطر المطبوع */
    s.push(soft(452, 915, 346, 48, '#fdecbc'));
    if (st.dateImg) s.push(put(st.dateImg, 620 - st.dateImg.w / 2, 945));
    if (st.dateHImg) s.push(put(st.dateHImg, 620 - st.dateHImg.w / 2, 979));

    /* ٥) اسم المعلمة على سطر «المعلمة /» */
    s.push(soft(178, 929, 130, 25, '#fdedbb'));
    if (st.teacherImg) s.push(put(st.teacherImg, 302 - st.teacherImg.w, 950));

    s.push('</svg>');
    return s.join('');
  }


  /* نص متعدد السطور → صورة (لأجزاء القرآن) */
  function renderLines(lines, fs, opt) {
    opt = opt || {};
    var S = 3, weight = opt.weight || '700';
    var m0 = document.createElement('canvas').getContext('2d');
    var setF = function (f) { return weight + ' ' + f + 'px ' + FONT_STACK; };
    m0.font = setF(fs * S);
    var widest = 0;
    for (var i = 0; i < lines.length; i++) widest = Math.max(widest, m0.measureText(lines[i]).width);
    var gap = fs * 1.18 * S;
    var pad = Math.ceil(fs * 0.75 * S);
    var cw = Math.ceil(widest) + pad * 2;
    var ch = Math.ceil(gap * (lines.length - 1) + fs * 2.1 * S) + pad * 2;
    var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    var cx = cv.getContext('2d');
    cx.font = setF(fs * S);
    cx.direction = 'rtl'; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic';
    var firstBase = pad + fs * S * 1.35;
    var lastBase = firstBase + gap * (lines.length - 1);
    for (var k = 0; k < lines.length; k++) {
      var by = firstBase + gap * k;
      if (opt.gold) {
        var g = cx.createLinearGradient(0, by - fs * S, 0, by + fs * S * 0.25);
        g.addColorStop(0, '#efd489'); g.addColorStop(0.42, '#c9a227'); g.addColorStop(1, '#8a6a0d');
        cx.lineWidth = Math.max(1, fs * S * 0.05); cx.strokeStyle = '#7a5c0b'; cx.lineJoin = 'round';
        cx.strokeText(lines[k], cw / 2, by);
        cx.fillStyle = g;
      } else { cx.fillStyle = opt.color || INK; }
      cx.fillText(lines[k], cw / 2, by);
    }
    var d = cx.getImageData(0, 0, cw, ch).data;
    var minX = cw, maxX = -1, minY = ch, maxY = -1;
    for (var y = 0; y < ch; y++) {
      for (var x = 0; x < cw; x++) {
        if (d[(y * cw + x) * 4 + 3] > 10) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < 0) return null;
    var m = Math.ceil(S * 1.6);
    minX = Math.max(0, minX - m); maxX = Math.min(cw - 1, maxX + m);
    minY = Math.max(0, minY - m); maxY = Math.min(ch - 1, maxY + m);
    var w2 = maxX - minX + 1, h2 = maxY - minY + 1;
    var out = document.createElement('canvas'); out.width = w2; out.height = h2;
    out.getContext('2d').drawImage(cv, minX, minY, w2, h2, 0, 0, w2, h2);
    return { url: out.toDataURL('image/png'), w: w2 / S, h: h2 / S, base: (lastBase - minY) / S, fs: fs };
  }

  /* الأجزاء: سطر واحد كبير لو ينفع، وإلا لف على سطرين من غير ما يخرج بره الإطار */
  function partsImage(text, maxW) {
    var t = String(text || '').trim();
    if (!t) return null;
    var m0 = document.createElement('canvas').getContext('2d');
    var meas = function (x, fs) { m0.font = '700 ' + fs + 'px ' + FONT_STACK; return m0.measureText(x).width; };
    for (var fs = 34; fs >= 20; fs--) {
      if (meas(t, fs) <= maxW) return renderLines([t], fs, { gold: true });
    }
    var wrap = function (x, f) {
      var words = x.split(' '), out = [], cur = '';
      for (var i = 0; i < words.length; i++) {
        var test = cur ? (cur + ' ' + words[i]) : words[i];
        if (cur && meas(test, f) > maxW) { out.push(cur); cur = words[i]; } else { cur = test; }
      }
      if (cur) out.push(cur);
      return out;
    };
    for (var f2 = 26; f2 >= 14; f2--) {
      var lines = wrap(t, f2);
      if (lines.length <= 2) return renderLines(lines, f2, { gold: true });
    }
    return renderLines(wrap(t, 14), 14, { gold: true });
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
    + '.cert-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;max-height:172px;overflow:auto;padding:2px}'
    + '.cert-chip.on{background:#17806c;border-color:#0f6b58;color:#fff}'
    + '.cert-dates{display:flex;gap:8px;flex-wrap:wrap}' + '.cert-flab{flex:1;min-width:180px;display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:800;color:#17806c}'
    + '.cert-dates input{width:100%;padding:10px 12px;border-radius:12px;border:2px solid #dcefe8;font-family:inherit;font-size:16px;font-weight:700;background:#fff}'
    + '.cert-dates input[type=date]{text-align:right}'
    + '.cert-find{width:100%;margin-top:8px;padding:9px 12px;border-radius:12px;border:2px solid #dcefe8;'
    + 'font-family:inherit;font-size:15px;font-weight:700;background:#f7fdfb}'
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
      '<div class="cert-head"><div style="flex:1"><b>الشهادات</b><small>شهادة حفظ القرآن — جاهزة للطباعة، وكل حاجة في المتصفح</small></div>' +
      '<button class="cert-x" id="certX" type="button">✕</button></div>' +
      '<div class="cert-body">' +
        '<div class="cert-card"><h4>اسم الطالب</h4>' +
          '<input type="text" id="certName" placeholder="اكتب اسم الطالب" autocomplete="off">' +
        '</div>' +
        '<div class="cert-card"><h4>الأجزاء اللي حفظها</h4>' +
          '<div class="cert-note" id="certPartsPreview" style="margin:0 0 6px">اختَر جزء واحد أو أكتر من الشرائح — والجملة بتتكتب لوحدها.</div>' +
          '<input type="text" class="cert-find" id="certFind" placeholder="ابحث عن جزء… (١ لـ ٣٠)" autocomplete="off">' +
          '<div class="cert-chips" id="certChips"></div>' +
        '</div>' +
        '<div class="cert-card"><h4>تاريخ الشهادة</h4>' +
          '<div class="cert-dates">' +
            '<label class="cert-flab">التاريخ الميلادي<input type="date" id="certDateG"></label>' +
            '<label class="cert-flab">التاريخ الهجري<input type="text" id="certDateH" placeholder="مثال: ٢٩ جمادى الآخرة ١٤٤٨ هـ" autocomplete="off"></label>' +
          '</div>' +
          '<button class="cert-b ghost" id="certDateReset" type="button" style="margin-top:8px;min-width:0;padding:9px 12px;font-size:14px">تاريخ النهاردة</button>' +
          '<div class="cert-note" style="margin-top:6px">الافتراضي تاريخ النهاردة. لو عدّلت الميلادي، الهجري بيتحسب لوحده — وتقدر تعدّل الهجري بإيدك لو المتصفح حسبه غلط.</div>' +
        '</div>' +
        '<div class="cert-card"><h4>صورة الطالب</h4>' +
          '<input type="file" id="certPhoto" accept="image/*">' +
          '<div class="cert-note" style="margin-top:6px">الصورة بتفضل على جهازك — مفيش أي رفع على أي سيرفر.</div>' +
          '<div class="cert-note" id="certDragHint" style="margin-top:6px;color:#17806c">بعد «اعمل الشهادة»: اسحب على الصورة في المعاينة (فوق/تحت/يمين/شمال) عشان تظبط مكان الوش جوه الإطار.</div>' +
          '<button class="cert-b ghost" id="certReset" type="button" style="margin-top:8px;min-width:0;padding:9px 12px;font-size:14px">وسط الصورة</button>' +
        '</div>' +
        '<div class="cert-btns">' +
          '<button class="cert-b main" id="certMake" type="button">اعمل الشهادة</button>' +
          '<button class="cert-b gold" id="certPdf" type="button" disabled>تحميل PDF</button>' +
          '<button class="cert-b ghost" id="certPng" type="button" disabled>تحميل صورة</button>' +
        '</div>' +
        '<div class="cert-prev" id="certPrev"><div class="cert-note" style="padding:14px">اكتب الاسم واختار الصورة واضغط «اعمل الشهادة».</div></div>' +
      '</div></div>';
    document.body.appendChild(ov);
    el('certX').addEventListener('click', function () { ov.classList.remove('on'); });
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.classList.remove('on'); });

    /* كل الأجزاء + ربع ونصف القرآن */
    var chips = [];
    for (var j = 1; j <= 30; j++) chips.push('جزء ' + D(String(j)));
    chips.push('ربع القرآن');
    chips.push('نصف القرآن');

    var chipsBox = el('certChips');
    chipsBox.innerHTML = chips.map(function (c) {
      return '<button class="cert-chip" type="button" data-c="' + c + '">' + c + '</button>';
    }).join('');

    var syncChips = function () {
      var all = chipsBox.querySelectorAll('.cert-chip');
      for (var k = 0; k < all.length; k++) {
        var c = all[k].getAttribute('data-c');
        all[k].classList.toggle('on', SELECTED.indexOf(c) >= 0);
      }
      ST._sync = syncChips;
      var pv = el('certPartsPreview');
      if (pv) {
        var s = partsSentence();
        pv.textContent = s ? ('هتتكتب كده: ' + s) : 'اختَر جزء واحد أو أكتر من الشرائح — والجملة بتتكتب لوحدها.';
        pv.style.color = s ? '#17806c' : '#6a817d';
      }
    };
    var toggleChip = function (c) {
      var i = SELECTED.indexOf(c);
      if (i >= 0) SELECTED.splice(i, 1); else SELECTED.push(c);
      SELECTED.sort(function (a, b) { return chipIndex(a) - chipIndex(b); });
      syncChips();
    };

    chipsBox.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.cert-chip') : null;
      if (b) toggleChip(b.getAttribute('data-c'));
    });

    var norm = function (t) {
      return String(t || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
        .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).trim();
    };
    el('certFind').addEventListener('input', function () {
      var q = norm(this.value);
      var raw = this.value.trim();
      var all = chipsBox.querySelectorAll('.cert-chip');
      for (var k = 0; k < all.length; k++) {
        var c = all[k].getAttribute('data-c');
        all[k].style.display = (!q || norm(c).indexOf(q) >= 0 || (raw && c.indexOf(raw) >= 0)) ? '' : 'none';
      }
    });
    syncChips();

    /* التاريخ */
    el('certDateG').value = isoToday();
    el('certDateH').value = hijriText(new Date());
    el('certDateG').addEventListener('change', syncHijri);
    el('certDateG').addEventListener('input', syncHijri);
    el('certDateH').addEventListener('input', function () { H_TOUCH = true; });
    el('certDateReset').addEventListener('click', resetDates);
    el('certPhoto').addEventListener('change', function () {
      var f = this.files && this.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        ST.img = r.result; ST.fx = 0.5; ST.fy = 0.42;
        var im = new Image();
        im.onload = function () { ST.imgW = im.naturalWidth; ST.imgH = im.naturalHeight; };
        im.src = r.result;
      };
      r.readAsDataURL(f);
    });
    /* سحب الصورة جوه الإطار */
    var drag = null, pend = false;
    var pbox = el('certPrev');
    pbox.addEventListener('pointerdown', function (e) {
      if (!ST.img || !pbox.querySelector('img')) return;
      drag = { x: e.clientX, y: e.clientY, fx: (ST.fx == null ? 0.5 : ST.fx), fy: (ST.fy == null ? 0.42 : ST.fy) };
      try { pbox.setPointerCapture(e.pointerId); } catch (er) {}
      e.preventDefault();
    });
    pbox.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var img = pbox.querySelector('img'); if (!img) return;
      var r = img.getBoundingClientRect(); if (!r.width) return;
      var sc = W / r.width;
      var dw = (ST.imgW || PH.w), dh = (ST.imgH || PH.h);
      var k = Math.max(PH.w / dw, PH.h / dh);
      dw = dw * k; dh = dh * k;
      ST.fx = Math.min(1, Math.max(0, drag.fx - ((e.clientX - drag.x) * sc) / dw));
      ST.fy = Math.min(1, Math.max(0, drag.fy - ((e.clientY - drag.y) * sc) / dh));
      if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; paint(); }); }
      e.preventDefault();
    });
    var endDrag = function () { if (!drag) return; drag = null; paint(); };
    pbox.addEventListener('pointerup', endDrag);
    pbox.addEventListener('pointercancel', endDrag);
    el('certReset').addEventListener('click', function () {
      ST.fx = 0.5; ST.fy = 0.42; if (ST.img) paint();
    });

    el('certMake').addEventListener('click', render);
    el('certPdf').addEventListener('click', exportPdf);
    el('certPng').addEventListener('click', exportPng);
  }

  var LAST = null;

  function render() {
    ST.name = el('certName').value.trim();
    ST.parts = partsSentence();
    if (!ST.name) { el('certName').focus(); return; }
    var go = function () {
      var gIso = (el('certDateG').value || isoToday());
      var gTxt = fmtG(gIso) || todayDates().g;
      var hTxt = (el('certDateH').value || '').trim();
      if (hTxt && !/هـ\s*$/.test(hTxt)) hTxt += ' هـ';
      try {
        ST.nameImg = renderText(ST.name, 372, 58, { gold: true });
        ST.hafizImg = renderText('الطالب: ' + ST.name, 238, 22, { color: INK, weight: '700', font: '"Baloo Bhaijaan 2","Noto Naskh Arabic","Segoe UI",sans-serif' });
        ST.partsImg = ST.parts ? partsImage(ST.parts, 330) : null;
        ST.dateImg = renderText('تاريخ اليوم: ' + gTxt + ' م', 320, 24, { color: INK });
        ST.dateHImg = hTxt ? renderText(hTxt, 320, 19, { color: '#4a6b63' }) : null;
        ST.teacherImg = renderText('أمال محمد', 152, 30, { color: INK });
      } catch (e) { ST.nameImg = null; }
      paint();
    };
    ensureBg(function () { loadNameFont(go); });
  }

  function paint() {
    var svg = buildSVG(ST);
    svgToPng(svg, 1.4, function (cv) {
      if (!cv) { el('certPrev').innerHTML = '<div class="cert-note" style="padding:14px">حصلت مشكلة في الرسم. جرّب تاني.</div>'; return; }
      LAST = cv;
      var box = el('certPrev'), img = box.querySelector('img');
      if (!img) {
        box.innerHTML = '<img alt="معاينة الشهادة">';
        img = box.querySelector('img');
      }
      img.src = cv.toDataURL('image/png');
      img.style.touchAction = 'none';
      img.style.cursor = 'grab';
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
    var wPt = 595.28, hPt = Math.round(595.28 * H / W * 100) / 100;
    var blob = makePDF(jpg, wPt, hPt, LAST.width, LAST.height);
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

  window.Cert = { open: open, buildSVG: buildSVG, dates: todayDates, set: function (o) {
    if (!o) return;
    if (o.name) ST.name = o.name;
    if (o.parts) { SELECTED = String(o.parts).split(/[،,]/).map(function (t) { return t.trim(); }).filter(function (t) { return !!t; }); if (ST._sync) ST._sync(); }
    if (o.img) ST.img = o.img;
    ensure();
    if (o.dateG) { el('certDateG').value = o.dateG; syncHijri(); }
    if (o.dateH) { el('certDateH').value = o.dateH; H_TOUCH = true; }
  } };
})();
