/* js-quran-v2.js — قسم القرآن الجديد: صفحات مصحف المدينة الحقيقية + اختيار الشيخ
   - الصفحات: صور مصحف المدينة (٦٠٤ صفحة) من مستودع quran-mushaf على GitHub.
   - الصوت: كل آية بصوت الشيخ المختار من EveryAyah (ملف لكل آية، مطابق للآية بالظبط).
   - التنقل: زر «الصفحة التالية» و«الصفحة السابقة»، وعرض مكبّر لخمسة سطور تقريبًا. */
(function () {
  'use strict';
  var IMG = 'https://raw.githubusercontent.com/mradwan673/quran-mushaf/main/mushaf/page-';
  var AYA = 'https://everyayah.com/data/';
  var RECITERS = [
    { id: 'husary_mujawwad', name: 'الحصري (المصحف المجوَّد)', folder: 'Husary_Mujawwad_64kbps' },
    { id: 'minshawi', name: 'المنشاوي', folder: 'Minshawy_Murattal_128kbps' },
    { id: 'alafasy', name: 'مشاري راشد العفاسي', folder: 'Alafasy_128kbps' }
  ];
  var PAGES = window.QURAN_PAGES || {};
  var SURAHS = (window.SURAH_DATA && window.SURAH_DATA.surahs) || {};
  var st = { page: 1, reciter: store.get('qreciter', 'alafasy'), playing: null, audio: null, auto: false, zoom: 1.6 };
  if (!RECITERS.some(function (r) { return r.id === st.reciter; })) st.reciter = 'alafasy';

  var CSS = ''
    + '.qv{display:flex;flex-direction:column;gap:10px;font-family:inherit}'
    + '.qv-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'
    + '.qv-top .lbl{font-size:12.5px;font-weight:800;color:#6a817d;margin:0}'
    + '.qv-rec{display:flex;flex-wrap:wrap;gap:6px}'
    + '.qv-rec button{cursor:pointer;font-family:inherit;font-weight:800;font-size:13.5px;padding:8px 12px;border-radius:12px;'
    + 'border:2px solid #d7e9e4;background:#fff;color:#1e2f2c}'
    + '.qv-rec button.on{background:linear-gradient(135deg,#2fb59a,#1d8f78);color:#fff;border-color:#1d8f78;'
    + 'box-shadow:0 6px 16px rgba(31,140,118,.28)}'
    + '.qv-stage{position:relative;border-radius:18px;overflow:hidden;background:#f6f1e6;border:1px solid #e6dcc4;'
    + 'height:min(58vh,560px);min-height:300px;display:flex;align-items:flex-start;justify-content:center}'
    + '.qv-scroll{position:absolute;inset:0;overflow:auto;direction:ltr;-webkit-overflow-scrolling:touch}'
    + '.qv-scroll img{display:block;height:auto;image-rendering:auto;margin:0 auto;user-select:none;-webkit-user-drag:none}'
    + '.qv-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:800;'
    + 'color:#8a7c5c;background:#f6f1e6;z-index:2;font-size:15px}'
    + '.qv-load.off{display:none}'
    + '.qv-nav{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap}'
    + '.qv-nav .pg{font-weight:900;font-size:15px;color:#1e2f2c;background:#fff;border:1px solid #dcefe8;'
    + 'border-radius:12px;padding:6px 12px}'
    + '.qv-btn{cursor:pointer;font-family:inherit;font-weight:900;font-size:15px;padding:10px 16px;border-radius:14px;'
    + 'border:none;background:linear-gradient(135deg,#f6cf6b,#e3a92c);color:#4a3405;box-shadow:0 8px 18px rgba(210,160,40,.3)}'
    + '.qv-btn:active{transform:scale(.97)}'
    + '.qv-btn.ghost{background:#fff;color:#1e2f2c;border:2px solid #dcefe8;box-shadow:none}'
    + '.qv-ayahs{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px;scrollbar-width:thin}'
    + '.qv-chip{flex:0 0 auto;cursor:pointer;font-family:inherit;font-weight:800;font-size:14px;padding:9px 13px;'
    + 'border-radius:14px;border:2px solid #dcefe8;background:#fff;color:#1e2f2c;min-width:52px}'
    + '.qv-chip.on{background:linear-gradient(135deg,#2fb59a,#1d8f78);color:#fff;border-color:#1d8f78}'
    + '.qv-now{font-family:"Amiri Quran","Amiri",serif;font-size:clamp(19px,2.4vw,26px);line-height:2;text-align:center;'
    + 'background:#fffdf6;border:1px solid #ecdfc0;border-radius:14px;padding:10px 12px;min-height:58px;color:#1e2f2c}'
    + '.qv-now small{display:block;font-family:inherit;font-size:12.5px;font-weight:800;color:#8a7c5c;margin-top:4px}'
    + '.qv-note{font-size:12.5px;font-weight:700;color:#6a817d;line-height:1.7}'
    + '.qv-mini{display:flex;gap:6px;flex-wrap:wrap}'
    + '.qv-mini button{cursor:pointer;font-family:inherit;font-weight:800;font-size:12.5px;padding:7px 11px;border-radius:11px;'
    + 'border:1px solid #dcefe8;background:#fff;color:#1e2f2c}'
    + '.qv-mini button.on{background:#e4f6f1;color:#0f766e;border-color:#9ed9c9}'
    + '@media(max-width:720px){.qv-stage{height:min(52vh,440px)}.qv-btn{font-size:14px;padding:9px 12px}}';

  function css() {
    if (document.getElementById('qvStyle')) return;
    var s = document.createElement('style');
    s.id = 'qvStyle'; s.textContent = CSS; document.head.appendChild(s);
  }
  function pad3(n) { n = String(n); while (n.length < 3) n = '0' + n; return n; }
  function imgURL(p) { return IMG + pad3(p) + '.jpg'; }
  function reciter() { for (var i = 0; i < RECITERS.length; i++) if (RECITERS[i].id === st.reciter) return RECITERS[i]; return RECITERS[2]; }
  function ayahURL(s, a) { return AYA + reciter().folder + '/' + pad3(s) + pad3(a) + '.mp3'; }
  function pageRefs(p) { return PAGES[String(p)] || []; }
  var SNAMES = window.SURAH_NAMES || {};
  function surahName(n) {
    if (SNAMES[String(n)]) return 'سورة ' + SNAMES[String(n)];
    var s = SURAHS[String(n)];
    return s ? s.name : ('سورة ' + n);
  }
  function verseText(s, a) {
    var su = SURAHS[String(s)];
    if (!su || !su.verses) return '';
    for (var i = 0; i < su.verses.length; i++) if (su.verses[i].n === a) return su.verses[i].text || '';
    return (su.verses[a - 1] && su.verses[a - 1].text) || '';
  }
  function arNum(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  var el = {};
  function build(root) {
    css();
    root.innerHTML = ''
      + '<div class="qv">'
      + '  <div class="qv-top"><span class="lbl">الشيخ:</span><div class="qv-rec" id="qvRec"></div>'
      + '    <div class="qv-mini" style="margin-inline-start:auto">'
      + '      <button type="button" id="qvZoom">🔍 تكبير / تصغير</button>'
      + '      <button type="button" id="qvAuto">▶ تشغيل متتابع</button>'
      + '    </div>'
      + '  </div>'
      + '  <div class="qv-stage"><div class="qv-scroll" id="qvScroll"><img id="qvImg" alt="صفحة المصحف"></div>'
      + '    <div class="qv-load" id="qvLoad">جارٍ تحميل الصفحة…</div></div>'
      + '  <div class="qv-nav">'
      + '    <button class="qv-btn" type="button" id="qvPrev">◀ الصفحة السابقة</button>'
      + '    <span class="pg" id="qvPg">صفحة ١</span>'
      + '    <button class="qv-btn" type="button" id="qvNext">الصفحة التالية ▶</button>'
      + '  </div>'
      + '  <div class="qv-now" id="qvNow">اختَر آية من الشريط تحت تسمعها بصوت الشيخ</div>'
      + '  <div class="qv-ayahs" id="qvAyahs"></div>'
      + '  <div class="qv-note" id="qvNote"></div>'
      + '</div>';
    el.root = root;
    el.img = root.querySelector('#qvImg');
    el.scroll = root.querySelector('#qvScroll');
    el.load = root.querySelector('#qvLoad');
    el.pg = root.querySelector('#qvPg');
    el.ayahs = root.querySelector('#qvAyahs');
    el.now = root.querySelector('#qvNow');
    el.note = root.querySelector('#qvNote');
    el.rec = root.querySelector('#qvRec');

    RECITERS.forEach(function (r) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = r.name; b.setAttribute('data-rec', r.id);
      b.addEventListener('click', function () { setReciter(r.id); });
      el.rec.appendChild(b);
    });
    root.querySelector('#qvPrev').addEventListener('click', function () { go(-1); });
    root.querySelector('#qvNext').addEventListener('click', function () { go(1); });
    root.querySelector('#qvZoom').addEventListener('click', function () {
      st.zoom = st.zoom >= 2.4 ? 1.0 : (st.zoom >= 1.55 ? 2.4 : 1.6);
      applyZoom();
    });
    root.querySelector('#qvAuto').addEventListener('click', function () {
      st.auto = !st.auto;
      root.querySelector('#qvAuto').classList.toggle('on', st.auto);
      if (st.auto) playFrom(currentFirstRef());
    });
    el.img.addEventListener('load', function () {
      el.load.classList.add('off');
      /* ننزل لمكان أول سطر من النص (نطّي إطار الصفحة العلوي) */
      try {
        var h = el.img.getBoundingClientRect().height || 0;
        el.scroll.scrollTop = Math.round(h * 0.20);
        el.scroll.scrollLeft = Math.round((el.scroll.scrollWidth - el.scroll.clientWidth) / 2);
      } catch (e) {}
    });
    el.img.addEventListener('error', function () { el.load.textContent = 'الصفحة مش راضية تتحمّل — جرّب زر الصفحة التالية'; });
    render(true);
  }

  function applyZoom() {
    var w = el.scroll.clientWidth || 320;
    el.img.style.width = Math.round(w * st.zoom) + 'px';
    el.img.style.height = 'auto';
  }
  function currentFirstRef() {
    var refs = pageRefs(st.page);
    return refs.length ? refs[0] : null;
  }
  function render(force) {
    var refs = pageRefs(st.page);
    el.pg.textContent = 'صفحة ' + arNum(st.page) + ' من ' + arNum(604);
    if (force || el.img.getAttribute('data-page') !== String(st.page)) {
      el.img.setAttribute('data-page', String(st.page));
      el.load.classList.remove('off');
      el.load.textContent = 'جارٍ تحميل الصفحة…';
      el.img.src = imgURL(st.page);
      applyZoom();
      el.scroll.scrollTop = 0; el.scroll.scrollLeft = 0;
      /* تحميل مسبق للصفحة اللي بعدها */
      try { var pre = new Image(); pre.src = imgURL(Math.min(604, st.page + 1)); } catch (e) {}
    }
    /* شريط الآيات */
    var h = '';
    var surahs = [];
    refs.forEach(function (rf) {
      if (surahs.indexOf(rf[0]) < 0) surahs.push(rf[0]);
      h += '<button class="qv-chip" type="button" data-s="' + rf[0] + '" data-a="' + rf[1] + '">' + arNum(rf[1]) + '</button>';
    });
    el.ayahs.innerHTML = h;
    Array.prototype.forEach.call(el.ayahs.querySelectorAll('.qv-chip'), function (b) {
      b.addEventListener('click', function () { play(+b.getAttribute('data-s'), +b.getAttribute('data-a')); });
    });
    var names = surahs.map(surahName).join(' · ');
    el.note.textContent = names + ' — الصوت بصوت ' + reciter().name + ' (ملف لكل آية من EveryAyah).';
    highlight();
    paintRec();
  }
  function paintRec() {
    Array.prototype.forEach.call(el.rec.querySelectorAll('button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-rec') === st.reciter);
    });
  }
  function highlight() {
    var cur = st.playing;
    Array.prototype.forEach.call(el.ayahs.querySelectorAll('.qv-chip'), function (b) {
      b.classList.toggle('on', !!cur && +b.getAttribute('data-s') === cur.s && +b.getAttribute('data-a') === cur.a);
    });
  }
  function stop() {
    if (st.audio) { try { st.audio.pause(); } catch (e) {} }
    st.playing = null; highlight();
  }
  function play(s, a) {
    stop();
    var audio = st.audio || (st.audio = new Audio());
    st.playing = { s: s, a: a };
    audio.src = ayahURL(s, a);
    audio.onended = function () {
      if (st.auto) nextAyah();
    };
    audio.onerror = function () {
      el.now.innerHTML = 'مش قادر أحمّل التلاوة دلوقتي — جرّب تاني' + '<small>' + reciter().name + '</small>';
    };
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
    var t = verseText(s, a);
    el.now.innerHTML = (t ? t : 'الآية ' + arNum(a)) +
      '<small>' + surahName(s) + ' · آية ' + arNum(a) + ' · بصوت ' + reciter().name + '</small>';
    highlight();
  }
  function nextAyah() {
    var refs = pageRefs(st.page);
    if (!st.playing) return;
    for (var i = 0; i < refs.length; i++) {
      if (refs[i][0] === st.playing.s && refs[i][1] === st.playing.a) {
        if (i + 1 < refs.length) { play(refs[i + 1][0], refs[i + 1][1]); return; }
        /* آخر آية في الصفحة: نقلب الصفحة ونكمل من أولها */
        if (st.page < 604) { st.page++; render(); var nf = currentFirstRef(); if (nf) play(nf[0], nf[1]); }
        return;
      }
    }
  }
  function playFrom(rf) { if (rf) play(rf[0], rf[1]); }
  function go(d) {
    var p = st.page + d;
    if (p < 1 || p > 604) return;
    st.page = p;
    if (!st.auto) stop();
    render();
    if (st.auto) { var nf = currentFirstRef(); if (nf) play(nf[0], nf[1]); }
  }
  function setReciter(id) {
    st.reciter = id;
    store.set('qreciter', id);
    var cur = st.playing;
    render();
    if (cur) play(cur.s, cur.a);
  }

  window.QuranView = {
    mount: function (root) { build(root); },
    setPage: function (p) { st.page = Math.min(604, Math.max(1, +p || 1)); stop(); render(); },
    page: function () { return st.page; },
    reciter: function () { return reciter(); },
    stop: stop,
    state: function () { return { page: st.page, reciter: st.reciter, playing: st.playing, auto: st.auto, zoom: st.zoom }; }
  };

  /* ===== التركيب التلقائي جوه السبورة ===== */
  function showView(v) {
    var qv = document.getElementById('qvRoot');
    var tw = document.getElementById('textWrap');
    var bp = document.getElementById('qvTabPages');
    var bt = document.getElementById('qvTabText');
    if (!qv || !tw) return;
    qv.style.display = (v === 'pages') ? '' : 'none';
    tw.style.display = (v === 'pages') ? 'none' : '';
    if (bp) bp.classList.toggle('primary', v === 'pages');
    if (bt) bt.classList.toggle('primary', v !== 'pages');
    if (v === 'pages') { try { QuranView.mount(qv); } catch (e) {} }
  }
  window.QuranShowView = showView;
  var mountedOn = null;
  function autoMount() {
    var qv = document.getElementById('qvRoot');
    if (!qv || qv === mountedOn) return;
    mountedOn = qv;
    try { build(qv); } catch (e) {}
    var bp = document.getElementById('qvTabPages'), bt = document.getElementById('qvTabText');
    if (bp) bp.addEventListener('click', function () { showView('pages'); });
    if (bt) bt.addEventListener('click', function () { showView('text'); });
    showView('pages');
  }
  document.addEventListener('DOMContentLoaded', function () { setTimeout(autoMount, 60); });
  setInterval(autoMount, 800);
})();
