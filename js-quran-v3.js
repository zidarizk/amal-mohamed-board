/* js-quran-v3.js — قسم القرآن: فهرس صور كل الصفحات + شاشة مصحف ثابتة (fixed) + أيقونة واحدة للشيخ
   - الصفحات: صور مصحف المدينة (٦٠٤ صفحة).
   - الفهرس: شبكة صور مصغّرة لكل الصفحات، تضغط الصفحة تفتحها كاملة على الشاشة.
   - الشاشة الكاملة: الصورة بعرض الشاشة بالكامل، والشريط العلوي والسفلي ثابتين ما يتحركوش مع السكرول. */
(function () {
  'use strict';
  var RAW = 'https://raw.githubusercontent.com/mradwan673/quran-mushaf/main/mushaf/page-';
  var AYA = 'https://everyayah.com/data/';
  var TOTAL = 604;
  var RECITERS = [
    { id: 'husary_mujawwad', name: 'الحصري المجوّد', folder: 'Husary_Mujawwad_64kbps' },
    { id: 'minshawi', name: 'المنشاوي', folder: 'Minshawy_Murattal_128kbps' },
    { id: 'alafasy', name: 'مشاري راشد العفاسي', folder: 'Alafasy_128kbps' }
  ];
  var PAGES = window.QURAN_PAGES || {};
  var SNAMES = window.SURAH_NAMES || {};
  var SURAHS = (window.SURAH_DATA && window.SURAH_DATA.surahs) || {};
  function g(k, d) { try { var v = store.get(k, d); return v == null ? d : v; } catch (e) { return d; } }
  function s(k, v) { try { store.set(k, v); } catch (e) {} }
  var st = {
    page: Math.min(TOTAL, Math.max(1, +g('qpage', 1) || 1)),
    reciter: g('qreciter', 'alafasy'),
    playing: null, audio: null, auto: false, idxBuilt: false, fsOpen: false, zoom: +g('qzoom', 1) || 1
  };
  if (!RECITERS.some(function (r) { return r.id === st.reciter; })) st.reciter = 'alafasy';

  var CSS = ''
    + '.qv{display:flex;flex-direction:column;gap:8px;font-family:inherit}'
    + '.qv-bar{display:flex;gap:8px;align-items:center;flex-wrap:nowrap}'
    + '.qv-pill{display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-family:inherit;font-weight:900;font-size:14px;'
    + 'padding:9px 12px;border-radius:14px;border:2px solid #d7e9e4;background:#fff;color:#123c34;box-shadow:0 4px 12px rgba(15,93,79,.08);'
    + 'flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.qv-pill .lbl{color:#6a817d;font-size:12.5px;font-weight:800}'
    + '.qv-pill .car{font-size:11px;color:#7c9a93}'
    + '.qv-pill:active{transform:scale(.98)}'
    + '.qv-ico{cursor:pointer;font-family:inherit;font-weight:900;font-size:12.5px;height:44px;padding:0 11px;border-radius:14px;'
    + 'border:2px solid #d7e9e4;background:#fff;display:inline-flex;align-items:center;justify-content:center;color:#123c34;white-space:nowrap;flex:0 0 auto}'
    + '.qv-ico:active{transform:scale(.96)}'
    + '.qv-prev{display:flex;align-items:center;gap:10px;border-radius:14px;background:#f6f1e6;border:1px solid #e6dcc4;'
    + 'cursor:pointer;padding:9px 10px;line-height:1.2}'
    + '.qv-prev img{display:block;width:54px;height:78px;object-fit:cover;object-position:top center;border-radius:8px;'
    + 'border:1px solid #e2d5b8;background:#fff}'
    + '.qv-prev-meta{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px}'
    + '.qv-prev-meta b{font-size:14px;font-weight:900;color:#123c34}'
    + '.qv-prev-meta small{font-size:12px;font-weight:700;color:#7c8f89;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.qv-open{flex:0 0 auto;font-weight:900;font-size:13px;color:#fff;background:linear-gradient(135deg,#2fb59a,#1d8f78);'
    + 'padding:9px 12px;border-radius:11px;box-shadow:0 6px 14px rgba(31,140,118,.25)}'
    + '.qv-note{font-size:12.5px;font-weight:700;color:#6a817d;line-height:1.7}'
    /* ===== شاشة المصحف الكاملة (ثابتة) ===== */
    + '.qv-fs{position:fixed;inset:0;z-index:2147482600;background:#f6f1e6;display:none;flex-direction:column;'
    + 'font-family:inherit;overscroll-behavior:contain}'
    + '.qv-fs.on{display:flex}'
    + '.qv-fs-top{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:8px 10px;background:#0f5d4f;color:#fff;'
    + 'padding-top:calc(8px + env(safe-area-inset-top))}'
    + '.qv-fs-top .t{font-weight:900;font-size:14.5px}'
    + '.qv-fs-top .sp{flex:1 1 auto}'
    + '.qv-fs-top button{cursor:pointer;font-family:inherit;font-weight:900;font-size:17px;width:40px;height:40px;border-radius:12px;'
    + 'border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);color:#fff;display:inline-flex;align-items:center;justify-content:center}'
    + '.qv-fs-top button.wide{width:auto;padding:0 12px;font-size:13.5px;gap:6px}'
    + '.qv-fs-body{flex:1 1 auto;overflow:auto;-webkit-overflow-scrolling:touch;background:#efe7d5;overscroll-behavior:contain}'
    + '.qv-fs-body img{display:block;width:100%;height:auto;margin:0;padding:0}'
    + '.qv-fs-strip{flex:0 0 auto;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;padding:6px 10px;background:#fffdf6;'
    + 'border-top:1px solid #e6dcc4;max-height:104px;overflow-y:auto}'
    + '.qv-chip{flex:0 0 auto;cursor:pointer;font-family:inherit;font-weight:900;font-size:13px;padding:6px 9px;border-radius:10px;'
    + 'border:1.5px solid #dcefe8;background:#fff;color:#123c34;min-width:36px;text-align:center}'
    + '.qv-chip.on{background:linear-gradient(135deg,#2fb59a,#1d8f78);color:#fff;border-color:#1d8f78}'
    + '.qv-fs-bot{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:8px 10px;background:#fff;border-top:1px solid #e6dcc4;'
    + 'padding-bottom:calc(8px + env(safe-area-inset-bottom))}'
    + '.qv-fs-bot .pg{flex:1 1 auto;text-align:center;font-weight:900;font-size:14px;color:#123c34}'
    + '.qv-fs-bot button{cursor:pointer;font-family:inherit;font-weight:900;font-size:14px;padding:11px 14px;border-radius:13px;border:none;'
    + 'background:linear-gradient(135deg,#f6cf6b,#e3a92c);color:#4a3405;box-shadow:0 6px 14px rgba(210,160,40,.28)}'
    + '.qv-fs-bot button.ghost{background:#fff;color:#123c34;border:2px solid #dcefe8;box-shadow:none}'
    + '.qv-fs-bot button:active{transform:scale(.97)}'
    + '.qv-fs-bot button.zoom{padding:11px 0;width:44px;font-size:19px;line-height:1}'
    + '.qv-fs-now{flex:0 0 auto;font-family:"Amiri Quran","Amiri",serif;font-size:16px;line-height:1.9;text-align:center;'
    + 'background:#fffdf6;color:#123c34;padding:6px 10px;border-top:1px solid #e6dcc4;display:none;max-height:92px;overflow:auto}'
    + '.qv-fs-now.on{display:block}'
    + '.qv-fs-now small{display:block;font-family:inherit;font-size:11.5px;font-weight:800;color:#8a7c5c}'
    /* ===== فهرس الصفحات ===== */
    + '.qv-idx{position:fixed;inset:0;z-index:2147482700;background:#fffdf6;display:none;flex-direction:column;font-family:inherit}'
    + '.qv-idx.on{display:flex}'
    + '.qv-idx-top{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:8px 10px;background:#0f5d4f;color:#fff;'
    + 'padding-top:calc(8px + env(safe-area-inset-top))}'
    + '.qv-idx-top .t{font-weight:900;font-size:14.5px}'
    + '.qv-idx-top .sp{flex:1 1 auto}'
    + '.qv-idx-top button{cursor:pointer;font-family:inherit;font-weight:900;font-size:17px;width:40px;height:40px;border-radius:12px;'
    + 'border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);color:#fff}'
    + '.qv-idx-tabs{flex:0 0 auto;display:flex;gap:8px;padding:8px 10px 0;background:#f6f1e6}'
    + '.qv-idx-tabs button{flex:1 1 0;cursor:pointer;font-family:inherit;font-weight:900;font-size:14px;padding:10px 8px;border-radius:12px 12px 0 0;'
    + 'border:1.5px solid #e0d6bd;border-bottom:none;background:#efe7d5;color:#6a5f45}'
    + '.qv-idx-tabs button.on{background:#fffdf6;color:#0f5d4f;border-color:#d7cba9}'
    + '.qv-surahs{flex:1 1 auto;overflow:auto;-webkit-overflow-scrolling:touch;background:#fffdf6;padding:6px 8px 14px}'
    + '.qv-sr{display:flex;align-items:center;gap:10px;width:100%;text-align:start;cursor:pointer;font-family:inherit;'
    + 'background:#fff;border:1px solid #ece2ca;border-radius:12px;padding:11px 12px;margin-bottom:6px}'
    + '.qv-sr .n{flex:0 0 auto;min-width:34px;height:34px;border-radius:50%;background:#e9f8f3;color:#0f5d4f;font-weight:900;'
    + 'font-size:13px;display:inline-flex;align-items:center;justify-content:center}'
    + '.qv-sr .nm{flex:1 1 auto;font-weight:900;font-size:16px;color:#123c34}'
    + '.qv-sr .pg{flex:0 0 auto;font-weight:800;font-size:12px;color:#7c9a93}'
    + '.qv-sr.on{background:#e9f8f3;border-color:#9ed9c9}'
    + '.qv-idx-jump{flex:0 0 auto;display:flex;gap:8px;align-items:center;padding:8px 10px;background:#f6f1e6;border-bottom:1px solid #e6dcc4}'
    + '.qv-idx-jump input{flex:1 1 auto;min-width:0;font-family:inherit;font-weight:800;font-size:14px;padding:9px 12px;border-radius:11px;'
    + 'border:1.5px solid #d7e9e4;background:#fff;color:#123c34}'
    + '.qv-idx-jump button{cursor:pointer;font-family:inherit;font-weight:900;font-size:13.5px;padding:9px 14px;border-radius:11px;border:none;'
    + 'background:linear-gradient(135deg,#2fb59a,#1d8f78);color:#fff}'
    + '.qv-idx-grid{flex:1 1 auto;overflow:auto;-webkit-overflow-scrolling:touch;display:grid;'
    + 'grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px;padding:10px;overscroll-behavior:contain}'
    + '.qv-th{position:relative;display:block;width:100%;height:0;padding:0 0 143.3% 0;cursor:pointer;border:1px solid #e6dcc4;'
    + 'border-radius:10px;overflow:hidden;background:#f2ece0;background-repeat:no-repeat;line-height:0;box-sizing:border-box}'
    + '.qv-th b{position:absolute;left:50%;bottom:5px;transform:translateX(-50%);background:rgba(15,93,79,.92);color:#fff;'
    + 'font-family:inherit;font-weight:900;font-size:11px;padding:2px 7px;border-radius:8px;line-height:1.5;white-space:nowrap}'
    + '.qv-th.cur{outline:3px solid #e3a92c;outline-offset:-3px}'
    /* ===== قائمة الشيخ ===== */
    + '.qv-sheet{position:fixed;inset:0;z-index:2147482800;display:none;font-family:inherit}'
    + '.qv-sheet.on{display:block}'
    + '.qv-sheet .bd{position:absolute;inset:0;background:rgba(8,40,34,.45)}'
    + '.qv-sheet .pane{position:absolute;inset-inline:0;bottom:0;background:#fff;border-radius:20px 20px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));'
    + 'box-shadow:0 -12px 40px rgba(0,0,0,.2)}'
    + '.qv-sheet h4{margin:0 0 10px;font-size:15px;font-weight:900;color:#123c34}'
    + '.qv-sheet .opt{display:flex;align-items:center;gap:10px;width:100%;text-align:start;cursor:pointer;font-family:inherit;'
    + 'font-weight:900;font-size:15px;padding:13px 12px;border-radius:14px;border:2px solid #e6f3ef;background:#fbfefd;color:#123c34;margin-bottom:8px}'
    + '.qv-sheet .opt .ck{margin-inline-start:auto;color:#1d8f78;font-size:16px;opacity:0}'
    + '.qv-sheet .opt.on{border-color:#9ed9c9;background:#e9f8f3}'
    + '.qv-sheet .opt.on .ck{opacity:1}'
    + '@media(max-width:420px){.qv-pill{font-size:13px;padding:8px 11px}.qv-idx-grid{grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:7px;padding:8px}}';

  function css() {
    if (document.getElementById('qvStyle3')) return;
    var x = document.createElement('style');
    x.id = 'qvStyle3'; x.textContent = CSS; document.head.appendChild(x);
  }
  function pad3(n) { n = String(n); while (n.length < 3) n = '0' + n; return n; }
  function rawURL(p) { return RAW + pad3(p) + '.jpg'; }
  function rec() { for (var i = 0; i < RECITERS.length; i++) if (RECITERS[i].id === st.reciter) return RECITERS[i]; return RECITERS[2]; }
  function ayahURL(su, a) { return AYA + rec().folder + '/' + pad3(su) + pad3(a) + '.mp3'; }
  function refs(p) { return PAGES[String(p)] || []; }
  function arNum(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function surahName(n) {
    if (SNAMES[String(n)]) return 'سورة ' + SNAMES[String(n)];
    var x = SURAHS[String(n)];
    return x ? x.name : ('سورة ' + n);
  }
  function verseText(su, a) {
    var x = SURAHS[String(su)];
    if (!x || !x.verses) return '';
    for (var i = 0; i < x.verses.length; i++) if (x.verses[i].n === a) return x.verses[i].text || '';
    return (x.verses[a - 1] && x.verses[a - 1].text) || '';
  }

  var el = {};
  function build(root) {
    css();
    root.innerHTML = ''
      + '<div class="qv">'
      + '  <div class="qv-bar">'
      + '    <button type="button" class="qv-pill" id="qvRecBtn"><span class="lbl">الشيخ:</span> <span id="qvRecLbl">…</span> <span class="car">▾</span></button>'
      + '    <button type="button" class="qv-ico" id="qvIdxBtn">الفهرس</button>'
      + '    <button type="button" class="qv-ico" id="qvFsBtn">شاشة كاملة</button>'
      + '  </div>'
      + '  <div class="qv-prev" id="qvPrev">'
      + '    <img id="qvPrevImg" alt="صفحة المصحف">'
      + '    <div class="qv-prev-meta"><b id="qvPrevBadge">صفحة ١</b><small id="qvPrevSub">اضغط لفتح المصحف</small></div>'
      + '    <span class="qv-open">افتح المصحف</span>'
      + '  </div>'
      + '  <div class="qv-note" id="qvNote"></div>'
      + '</div>';
    el.root = root;
    el.prev = root.querySelector('#qvPrev');
    el.prevImg = root.querySelector('#qvPrevImg');
    el.prevBadge = root.querySelector('#qvPrevBadge');
    el.prevSub = root.querySelector('#qvPrevSub');
    el.note = root.querySelector('#qvNote');
    el.recLbl = root.querySelector('#qvRecLbl');
    el.prevImg.addEventListener('error', function () {
      el.prevImg.style.opacity = '.35';
    });
    root.querySelector('#qvRecBtn').addEventListener('click', openRec);
    root.querySelector('#qvIdxBtn').addEventListener('click', openIndex);
    root.querySelector('#qvFsBtn').addEventListener('click', function () { openViewer(st.page); });
    el.prev.addEventListener('click', function () { openViewer(st.page); });
    renderSection(true);
  }

  function renderSection(force) {
    if (!el.prevImg) return;
    el.recLbl.textContent = rec().name;
    var names0 = [];
    refs(st.page).forEach(function (r) { var n = surahName(r[0]); if (names0.indexOf(n) < 0) names0.push(n); });
    el.prevBadge.textContent = 'صفحة ' + arNum(st.page) + ' من ' + arNum(TOTAL);
    if (el.prevSub) el.prevSub.textContent = names0.length ? names0.join(' · ') : 'اضغط لفتح المصحف';
    if (force || el.prevImg.getAttribute('data-p') !== String(st.page)) {
      el.prevImg.setAttribute('data-p', String(st.page));
      el.prevImg.src = rawURL(st.page);
    }
    var names = [];
    refs(st.page).forEach(function (r) { var n = surahName(r[0]); if (names.indexOf(n) < 0) names.push(n); });
    el.note.textContent = (names.length ? names.join(' · ') + ' — ' : '') +
      'الفهرس فيه كل الصفحات، والشيخ الحالي: ' + rec().name + '.';
  }

  /* ===== قائمة اختيار الشيخ ===== */
  var sheet = null;
  function buildSheet() {
    if (sheet) return sheet;
    sheet = document.createElement('div');
    sheet.className = 'qv-sheet';
    sheet.id = 'qvRecSheet';
    sheet.innerHTML = '<div class="bd" data-close="1"></div><div class="pane"><h4>اختَر الشيخ</h4><div id="qvRecOpts"></div></div>';
    document.body.appendChild(sheet);
    sheet.addEventListener('click', function (e) { if (e.target.getAttribute('data-close')) closeRec(); });
    return sheet;
  }
  function paintRec() {
    var box = document.getElementById('qvRecOpts');
    if (!box) return;
    box.innerHTML = '';
    RECITERS.forEach(function (r) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt' + (r.id === st.reciter ? ' on' : '');
      b.innerHTML = '<span>' + r.name + '</span><span class="ck">✓</span>';
      b.addEventListener('click', function () { setReciter(r.id); closeRec(); });
      box.appendChild(b);
    });
  }
  function openRec() { buildSheet(); paintRec(); sheet.classList.add('on'); }
  function closeRec() { if (sheet) sheet.classList.remove('on'); }
  function setReciter(id) {
    st.reciter = id; s('qreciter', id);
    var cur = st.playing;
    renderSection();
    var fsLbl = document.getElementById('qvFsRecLbl');
    if (fsLbl) fsLbl.textContent = rec().name;
    if (cur) play(cur.s, cur.a);
  }

  /* ===== فهرس كل الصفحات ===== */
  var idxEl = null, io = null;
  function loadThumb(im) {
    if (!im || im.getAttribute('src')) return;
    var u = im.getAttribute('data-src');
    if (!u) return;
    im.onload = function () { im.onload = null; scheduleThumbs(); };
    im.onerror = function () {
      im.onerror = null;
      var cell = im.parentNode;
      im.src = rawURL(+cell.getAttribute('data-p'));
    };
    im.src = u;
  }
  function buildIndex() {
    if (idxEl) return idxEl;
    idxEl = document.createElement('div');
    idxEl.className = 'qv-idx'; idxEl.id = 'qvIdx';
    idxEl.innerHTML = ''
      + '<div class="qv-idx-top"><span class="t">فهرس المصحف</span><span class="sp"></span>'
      + '<button type="button" id="qvIdxX" title="إغلاق">✕</button></div>'
      + '<div class="qv-idx-tabs"><button type="button" id="qvTabS" class="on">فهرس السور</button>'
      + '<button type="button" id="qvTabP">صور الصفحات</button></div>'
      + '<div class="qv-idx-jump" id="qvJumpRow" style="display:none"><input id="qvJump" type="text" inputmode="numeric" placeholder="رقم الصفحة (١ – ٦٠٤)">'
      + '<button type="button" id="qvJumpGo">اذهب</button></div>'
      + '<div class="qv-idx-grid" id="qvIdxGrid" style="display:none"></div>'
      + '<div class="qv-surahs" id="qvSurahs"></div>';
    document.body.appendChild(idxEl);
    var grid = idxEl.querySelector('#qvIdxGrid');
    var frag = document.createDocumentFragment();
    for (var p = 1; p <= TOTAL; p++) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'qv-th'; b.setAttribute('data-p', p);
      b.innerHTML = '<b>' + arNum(p) + '</b>';
      frag.appendChild(b);
    }
    grid.appendChild(frag);
    grid.addEventListener('scroll', scheduleThumbs, { passive: true });
    window.addEventListener('resize', scheduleThumbs);
    grid.addEventListener('click', function (e) {
      var cell = e.target.closest ? e.target.closest('.qv-th') : null;
      if (!cell) return;
      var p = +cell.getAttribute('data-p');
      closeIndex(); openViewer(p);
    });
    idxEl.querySelector('#qvIdxX').addEventListener('click', closeIndex);
    idxEl.querySelector('#qvTabS').addEventListener('click', function () { idxTab('s'); });
    idxEl.querySelector('#qvTabP').addEventListener('click', function () { idxTab('p'); });
    var jump = idxEl.querySelector('#qvJump');
    function doJump() {
      var v = String(jump.value || '').replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); }).replace(/\D/g, '');
      var n = +v;
      if (!n || n < 1 || n > TOTAL) { jump.value = ''; return; }
      jump.value = ''; closeIndex(); openViewer(n);
    }
    idxEl.querySelector('#qvJumpGo').addEventListener('click', doJump);
    jump.addEventListener('keydown', function (e) { if (e.key === 'Enter') doJump(); });
    return idxEl;
  }
  var thumbTimer = null, PER_SHEET = 80, COLS = 10, ROWS = 8;
  var SELF = (document.currentScript && document.currentScript.src) || '';
  var BASE = SELF ? SELF.replace(/[^\/]*$/, '') : '';
  function paintCell(cell, p) {
    if (cell.getAttribute('data-bg')) return;
    var i = (p - 1) % PER_SHEET, col = i % COLS, row = Math.floor(i / COLS);
    var sheet = Math.floor((p - 1) / PER_SHEET) + 1;
    cell.setAttribute('data-bg', '1');
    cell.style.backgroundImage = "url('" + BASE + 'mushaf-idx-' + sheet + ".jpg?v=1')";
    cell.style.backgroundSize = (COLS * 100) + '% ' + (ROWS * 100) + '%';
    cell.style.backgroundPosition = (col * 100 / (COLS - 1)).toFixed(3) + '% ' + (row * 100 / (ROWS - 1)).toFixed(3) + '%';
  }
  function scheduleThumbs() {
    if (thumbTimer) return;
    thumbTimer = setTimeout(function () { thumbTimer = null; paintThumbs(); }, 100);
  }
  function paintThumbs() {
    if (!idxEl) return;
    var grid = idxEl.querySelector('#qvIdxGrid');
    if (!grid || !grid.clientHeight) return;
    var cells = grid.children;
    if (!cells.length) return;
    var c0 = cells[0].getBoundingClientRect();
    var cellH = c0.height + 8;
    var cellW = c0.width + 8;
    if (cellH < 20 || cellW < 20) return;
    var cols = Math.max(1, Math.round((grid.clientWidth + 8) / cellW));
    var top = grid.scrollTop, vh = grid.clientHeight;
    var firstRow = Math.max(0, Math.floor(top / cellH) - 2);
    var lastRow = Math.ceil((top + vh) / cellH) + 2;
    var start = Math.max(0, firstRow * cols);
    var end = Math.min(cells.length - 1, lastRow * cols + cols - 1);
    for (var i = start; i <= end; i++) paintCell(cells[i], i + 1);
  }
  var surahPageCache = null;
  function surahFirstPages() {
    if (surahPageCache) return surahPageCache;
    var f = {};
    for (var p = 1; p <= TOTAL; p++) {
      var rs = PAGES[String(p)] || [];
      for (var i = 0; i < rs.length; i++) {
        if (rs[i][1] === 1 && !f[rs[i][0]]) f[rs[i][0]] = p;
      }
    }
    surahPageCache = f;
    return f;
  }
  function buildSurahs() {
    var box = idxEl.querySelector('#qvSurahs');
    if (!box || box.getAttribute('data-built')) return;
    var fp = surahFirstPages(), h = '';
    for (var s = 1; s <= 114; s++) {
      var nm = SNAMES[String(s)] || ('سورة ' + s);
      h += '<button type="button" class="qv-sr" data-s="' + s + '" data-p="' + (fp[s] || 1) + '">'
        + '<span class="n">' + arNum(s) + '</span>'
        + '<span class="nm">' + nm + '</span>'
        + '<span class="pg">صفحة ' + arNum(fp[s] || 1) + '</span></button>';
    }
    box.innerHTML = h;
    box.setAttribute('data-built', '1');
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.qv-sr') : null;
      if (!b) return;
      closeIndex();
      openViewer(+b.getAttribute('data-p'));
    });
  }
  function idxTab(which) {
    var sBtn = idxEl.querySelector('#qvTabS'), pBtn = idxEl.querySelector('#qvTabP');
    var surahs = idxEl.querySelector('#qvSurahs'), grid = idxEl.querySelector('#qvIdxGrid'), jump = idxEl.querySelector('#qvJumpRow');
    var showS = which === 's';
    sBtn.classList.toggle('on', showS); pBtn.classList.toggle('on', !showS);
    surahs.style.display = showS ? '' : 'none';
    grid.style.display = showS ? 'none' : '';
    jump.style.display = showS ? 'none' : '';
    if (!showS) setTimeout(paintThumbs, 30);
  }
  function openIndex() {
    buildIndex();
    buildSurahs();
    idxTab('s');
    idxEl.classList.add('on');
    var grid = idxEl.querySelector('#qvIdxGrid');
    Array.prototype.forEach.call(idxEl.querySelectorAll('.qv-th.cur'), function (x) { x.classList.remove('cur'); });
    var cur = idxEl.querySelector('.qv-th[data-p="' + st.page + '"]');
    if (cur) { cur.classList.add('cur'); grid.scrollTop = Math.max(0, cur.offsetTop - grid.clientHeight / 2); }
    lockScroll(true);
    setTimeout(paintThumbs, 30);
    setTimeout(paintThumbs, 400);
    setTimeout(paintThumbs, 1200);
    setTimeout(paintThumbs, 3000);
  }
  function closeIndex() {
    if (idxEl) idxEl.classList.remove('on');
    if (!st.fsOpen) lockScroll(false);
  }
  function lockScroll(on) {
    try {
      document.documentElement.style.overflow = on ? 'hidden' : '';
      document.body.style.overflow = on ? 'hidden' : '';
    } catch (e) {}
  }

  /* ===== شاشة المصحف الثابتة ===== */
  var fsEl = null;
  function buildViewer() {
    if (fsEl) return fsEl;
    fsEl = document.createElement('div');
    fsEl.className = 'qv-fs'; fsEl.id = 'qvFs';
    fsEl.innerHTML = ''
      + '<div class="qv-fs-top">'
      + '  <button type="button" id="qvFsX" title="إغلاق">✕</button>'
      + '  <span class="t">المصحف</span><span class="sp"></span>'
      + '  <button type="button" class="wide" id="qvFsRec"><span id="qvFsRecLbl">الشيخ</span> ▾</button>'
      + '  <button type="button" class="wide" id="qvFsIdx">الفهرس</button>'
      + '</div>'
      + '<div class="qv-fs-body" id="qvFsBody"><img id="qvFsImg" alt="صفحة المصحف"></div>'
      + '<div class="qv-fs-now" id="qvFsNow"></div>'
      + '<div class="qv-fs-strip" id="qvFsStrip"></div>'
      + '<div class="qv-fs-bot">'
      + '  <button type="button" class="ghost" id="qvFsPrev">السابقة</button>'
      + '  <span class="pg" id="qvFsPg">صفحة ١ من ٦٠٤</span>'
      + '  <button type="button" id="qvFsNext">التالية</button>'
      + '  <button type="button" class="ghost zoom" id="qvZoomOut">−</button>'
      + '  <button type="button" class="ghost zoom" id="qvZoomIn">+</button>'
      + '</div>';
    document.body.appendChild(fsEl);
    fsEl.querySelector('#qvFsX').addEventListener('click', closeViewer);
    fsEl.querySelector('#qvFsIdx').addEventListener('click', function () { openIndex(); });
    fsEl.querySelector('#qvFsRec').addEventListener('click', openRec);
    fsEl.querySelector('#qvZoomIn').addEventListener('click', function () { setZoom(st.zoom + 0.25); });
    fsEl.querySelector('#qvZoomOut').addEventListener('click', function () { setZoom(st.zoom - 0.25); });
    fsEl.querySelector('#qvFsPrev').addEventListener('click', function () { go(-1); });
    fsEl.querySelector('#qvFsNext').addEventListener('click', function () { go(1); });
    var img = fsEl.querySelector('#qvFsImg');
    img.addEventListener('load', function () { centerImage(); });
    return fsEl;
  }
  function centerImage() {
    if (!fsEl) return;
    var body = fsEl.querySelector('#qvFsBody'), img = fsEl.querySelector('#qvFsImg');
    var gap = body.clientHeight - img.getBoundingClientRect().height;
    img.style.marginTop = (gap > 8 ? Math.round(gap / 2) : 0) + 'px';
    img.style.marginBottom = '0';
  }
  function setZoom(z) {
    st.zoom = Math.min(2.5, Math.max(1, Math.round(z * 100) / 100));
    s('qzoom', st.zoom);
    applyZoom();
  }
  function applyZoom() {
    if (!fsEl) return;
    var img = fsEl.querySelector('#qvFsImg');
    img.style.width = Math.round(st.zoom * 100) + '%';
    img.style.maxWidth = 'none';
    setTimeout(centerImage, 60);
  }
  function renderViewer() {
    var img = fsEl.querySelector('#qvFsImg');
    fsEl.querySelector('#qvFsPg').textContent = 'صفحة ' + arNum(st.page) + ' من ' + arNum(TOTAL);
    fsEl.querySelector('#qvFsRecLbl').textContent = rec().name;
    if (img.getAttribute('data-p') !== String(st.page)) {
      img.setAttribute('data-p', String(st.page));
      img.src = rawURL(st.page);
      applyZoom();
      setTimeout(centerImage, 120);
      try { fsEl.querySelector('#qvFsBody').scrollTop = 0; } catch (e) {}
      try { var pre = new Image(); pre.src = rawURL(Math.min(TOTAL, st.page + 1)); } catch (e) {}
    }
    var strip = fsEl.querySelector('#qvFsStrip');
    var list = refs(st.page);
    var h = '<button type="button" class="qv-chip" id="qvPlayPage">▶</button>';
    list.forEach(function (r) {
      h += '<button type="button" class="qv-chip" data-s="' + r[0] + '" data-a="' + r[1] + '">' + arNum(r[1]) + '</button>';
    });
    strip.innerHTML = h;
    Array.prototype.forEach.call(strip.querySelectorAll('.qv-chip'), function (b) {
      if (b.id === 'qvPlayPage') { b.addEventListener('click', function () { var f = list[0]; if (f) play(f[0], f[1]); }); return; }
      b.addEventListener('click', function () { play(+b.getAttribute('data-s'), +b.getAttribute('data-a')); });
    });
    highlight();
  }
  function openViewer(p) {
    buildViewer();
    if (p) st.page = Math.min(TOTAL, Math.max(1, +p));
    s('qpage', st.page);
    st.fsOpen = true;
    fsEl.classList.add('on');
    lockScroll(true);
    renderViewer();
    renderSection();
  }
  function closeViewer() {
    if (!fsEl) return;
    st.fsOpen = false;
    fsEl.classList.remove('on');
    lockScroll(false);
    renderSection();
  }

  /* ===== الصوت ===== */
  function stop() {
    if (st.audio) { try { st.audio.pause(); } catch (e) {} }
    st.playing = null; highlight();
    var n = document.getElementById('qvFsNow');
    if (n) n.classList.remove('on');
  }
  function play(su, a) {
    stop();
    var audio = st.audio || (st.audio = new Audio());
    st.playing = { s: su, a: a };
    audio.src = ayahURL(su, a);
    audio.onended = function () { if (st.auto) nextAyah(); };
    audio.onerror = function () {
      var n = document.getElementById('qvFsNow');
      if (n) { n.classList.add('on'); n.innerHTML = 'مش قادر أحمّل التلاوة دلوقتي — جرّب تاني<small>' + rec().name + '</small>'; }
    };
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
    var now = document.getElementById('qvFsNow');
    if (now) {
      now.classList.add('on');
      now.innerHTML = (verseText(su, a) || ('الآية ' + arNum(a))) +
        '<small>' + surahName(su) + ' · آية ' + arNum(a) + ' · ' + rec().name + '</small>';
    }
    highlight();
  }
  function highlight() {
    var cur = st.playing;
    Array.prototype.forEach.call(document.querySelectorAll('#qvFsStrip .qv-chip'), function (b) {
      var sAttr = b.getAttribute('data-s'), aAttr = b.getAttribute('data-a');
      if (sAttr === null) return;
      b.classList.toggle('on', !!cur && +sAttr === cur.s && +aAttr === cur.a);
    });
  }
  function nextAyah() {
    if (!st.playing) return;
    var list = refs(st.page);
    for (var i = 0; i < list.length; i++) {
      if (list[i][0] === st.playing.s && list[i][1] === st.playing.a) {
        if (i + 1 < list.length) { play(list[i + 1][0], list[i + 1][1]); return; }
        if (st.page < TOTAL) { st.page++; s('qpage', st.page); renderViewer(); renderSection(); var f = refs(st.page)[0]; if (f) play(f[0], f[1]); }
        return;
      }
    }
  }
  function go(d) {
    var p = st.page + d;
    if (p < 1 || p > TOTAL) return;
    st.page = p; s('qpage', p);
    if (!st.auto) stop();
    renderViewer(); renderSection();
    if (st.auto) { var f = refs(st.page)[0]; if (f) play(f[0], f[1]); }
  }

  /* ===== فهرس سور مشترك (يستخدمه قسم التجويد كمان) ===== */
  var pickEl = null, pickCb = null;
  function closeSurahPicker() {
    if (pickEl) pickEl.classList.remove('on');
    lockScroll(false);
  }
  function openSurahPicker(cb, currentN) {
    css();
    pickCb = cb || null;
    if (!pickEl) {
      pickEl = document.createElement('div');
      pickEl.className = 'qv-idx'; pickEl.id = 'qvSurahPick';
      pickEl.innerHTML = ''
        + '<div class="qv-idx-top"><span class="t">فهرس السور</span><span class="sp"></span>'
        + '<button type="button" id="qvPickX" title="إغلاق">✕</button></div>'
        + '<div class="qv-surahs" id="qvPickList"></div>';
      document.body.appendChild(pickEl);
      pickEl.querySelector('#qvPickX').addEventListener('click', closeSurahPicker);
      pickEl.querySelector('#qvPickList').addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.qv-sr') : null;
        if (!b) return;
        var n = +b.getAttribute('data-s');
        closeSurahPicker();
        if (pickCb) { try { pickCb(n); } catch (err) {} }
      });
    }
    var fp = surahFirstPages(), h = '';
    for (var s = 1; s <= 114; s++) {
      var nm = SNAMES[String(s)] || ('سورة ' + s);
      h += '<button type="button" class="qv-sr' + (s === currentN ? ' on' : '') + '" data-s="' + s + '">'
        + '<span class="n">' + arNum(s) + '</span><span class="nm">' + nm + '</span>'
        + '<span class="pg">صفحة ' + arNum(fp[s] || 1) + '</span></button>';
    }
    var list = pickEl.querySelector('#qvPickList');
    list.innerHTML = h;
    pickEl.classList.add('on');
    lockScroll(true);
    var cur = list.querySelector('.qv-sr.on');
    list.scrollTop = cur ? Math.max(0, cur.offsetTop - 180) : 0;
  }
  window.QuranSurahPicker = openSurahPicker;

  /* ===== التبويبات والتركيب ===== */
  function showView(v, noFs) {
    var qv = document.getElementById('qvRoot');
    var tw = document.getElementById('textWrap');
    var bp = document.getElementById('qvTabPages');
    var bt = document.getElementById('qvTabText');
    if (!qv || !tw) return;
    qv.style.display = (v === 'pages') ? '' : 'none';
    tw.style.display = (v === 'pages') ? 'none' : '';
    if (bp) bp.classList.toggle('primary', v === 'pages');
    if (bt) bt.classList.toggle('primary', v !== 'pages');
    if (v === 'pages') { try { build(qv); } catch (e) {} if (!noFs) openViewer(st.page); }
  }
  window.QuranShowView = showView;

  window.QuranView = {
    mount: function (root) { build(root); },
    setPage: function (p) { st.page = Math.min(TOTAL, Math.max(1, +p || 1)); s('qpage', st.page); renderSection(); if (st.fsOpen) renderViewer(); },
    page: function () { return st.page; },
    reciter: function () { return rec(); },
    openIndex: openIndex,
    openViewer: openViewer,
    closeViewer: closeViewer,
    stop: stop,
    state: function () { return { page: st.page, reciter: st.reciter, playing: st.playing, fsOpen: st.fsOpen }; }
  };

  var mountedOn = null;
  function autoMount() {
    var qv = document.getElementById('qvRoot');
    if (!qv || qv === mountedOn) return;
    mountedOn = qv;
    try { build(qv); } catch (e) {}
    var bp = document.getElementById('qvTabPages'), bt = document.getElementById('qvTabText');
    if (bp) bp.addEventListener('click', function () { showView('pages'); });
    if (bt) bt.addEventListener('click', function () { showView('text'); });
    showView('pages', true);
  }
  document.addEventListener('DOMContentLoaded', function () { setTimeout(autoMount, 60); });
  setInterval(autoMount, 800);
})();
