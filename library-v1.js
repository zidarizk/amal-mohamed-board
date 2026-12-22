/* preview-library.js — نسخة تجريبية: صفحة رئيسية بشكل «مكتبة كتب»
   بتشتغل فوق التطبيق الأصلي من غير ما تلمس أي كود فيه:
   كل زر «افتح» بيدوس على نفس الزر الأصلي بتاع القسم. */
(function () {
  'use strict';

  var BOOKS = [
    { id: 'mushaf', title: 'المصحف والتلاوة',   cover: 'المصحف<br>والتلاوة', meta: '١١٤ سورة · تلاوة العفاسي', api: 'mushaf' },
    { id: 'tj',     title: 'التجويد وأحكامه',   cover: 'التجويد<br>الميسّر', meta: 'أحد عشر درسًا', api: 'tajweed' },
    { id: 'noor',   title: 'نور البيان',        cover: 'نور<br>البيان',   meta: '٩٤ صفحة', api: 'noor' },
    { id: 'salam',  title: 'سلم الآيات',        cover: 'سلم<br>الآيات',   meta: 'لعبة ترتيب الآيات', api: 'salam' },
    { id: 'qs',     title: 'قصص الأنبياء',      cover: 'قصص<br>الأنبياء', meta: '٢٥ قصة', api: 'qasas' },
    { id: 'quiz',   title: 'المسابقات',         cover: 'المسابقات',       meta: 'أسئلة وأجوبة', api: 'quiz' },
    { id: 'arb',    title: 'الأربعين النووية',  cover: 'الأربعين<br>النووية', meta: '٤٢ حديثًا', api: 'arbaeen' },
    { id: 'adab',   title: 'آداب الإسلام',      cover: 'آداب<br>الإسلام', meta: 'سنن وأدعية بمصادرها', api: 'adab' },
    { id: 'sira',   title: 'السيرة النبوية',    cover: 'السيرة<br>النبوية', meta: 'المحتوى قيد المراجعة', soon: true },
    { id: 'sahaba', title: 'صحابة رسول الله ﷺ', cover: 'صحابة<br>رسول الله ﷺ', meta: 'المحتوى قيد المراجعة', soon: true }
  ];

  var SOON = [
    { title: 'سيرة النبي ﷺ',   cover: 'سيرة<br>النبي ﷺ' },
    { title: 'صحابة رسول الله', cover: 'صحابة<br>رسول الله' },
    { title: 'أمهات المؤمنين',  cover: 'أمهات<br>المؤمنين' },
    { title: 'الصحابيات',       cover: 'الصحابيات' }
  ];

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function build() {
    var root = el('div', '');
    root.id = 'plib';

    /* top bar */
    var top = el('div', 'plib-top');
    top.appendChild(el('div', 'plib-logo', 'أ'));
    top.appendChild(el('div', 'plib-brand', 'أكاديمية أمل<small>المعلمة أمال محمد · خادمة القرآن</small>'));
    top.appendChild(el('div', 'plib-sp'));
    var joinTop = el('button', 'plib-close', 'دخول بالكود');
    joinTop.type = 'button';
    joinTop.addEventListener('click', function () { root.classList.remove('on'); });
    top.appendChild(joinTop);

    var closeTop = el('button', 'plib-close', 'الصفحة الأصلية');
    closeTop.type = 'button';
    closeTop.addEventListener('click', function () { root.classList.remove('on'); });
    top.appendChild(closeTop);
    root.appendChild(top);

    /* hero */
    var hero = el('div', 'plib-hero');
    hero.appendChild(el('h1', null, 'مكتبة الدروس'));
    hero.appendChild(el('p', null, 'كل الدروس مرتّبة في مكان واحد.<br>اختاري الكتاب واضغطي «افتح».'));
    var search = el('div', 'plib-search');
    var inp = document.createElement('input');
    inp.type = 'search'; inp.placeholder = 'ابحثي باسم الدرس';
    search.appendChild(inp);
    search.appendChild(el('span', null, '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5A1626" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'));
    hero.appendChild(search);
    root.appendChild(hero);

    /* category chips */
    var cats = el('div', 'plib-cats');
    ['كل الدروس', 'القرآن', 'التجويد', 'السيرة', 'الصحابة'].forEach(function (t, i) {
      var c = el('button', 'plib-chip' + (i === 0 ? ' on' : ''), t);
      c.type = 'button';
      cats.appendChild(c);
    });
    root.appendChild(cats);

    /* books */
    var sec = el('div', 'plib-sec');
    sec.appendChild(el('h2', null, 'كل الكتب'));
    sec.appendChild(el('div', 'plib-badge', '١٠ كتب'));
    sec.appendChild(el('div', 'plib-more', 'مرتّبة بالتصنيف'));
    root.appendChild(sec);

    var grid = el('div', 'plib-grid');
    BOOKS.forEach(function (b) {
      var card = el('div', 'plib-book' + (b.soon ? ' plib-soon' : ''));
      card.setAttribute('data-name', b.title);
      card.appendChild(el('div', 'plib-cover', '<div class="plib-rib"></div><div class="plib-ct">' + b.cover + '</div>'));
      card.appendChild(el('div', 'plib-bname', b.title));
      card.appendChild(el('div', 'plib-meta', b.meta));
      var btn = el('button', 'plib-open', b.soon ? 'قريبًا' : (b.note ? 'للمعلمة' : 'افتح'));
      btn.type = 'button';
      if (!b.soon) btn.addEventListener('click', function () { openBook(b); });
      card.appendChild(btn);
      grid.appendChild(card);
    });
    root.appendChild(grid);

    var strip = el('div', 'plib-strip', 'عندك <b>كود الغرفة</b> من المعلمة؟ اكتبيه في صفحة التلميذ وهتلاقي السؤال جاهز.');
    root.appendChild(strip);
    root.appendChild(el('div', 'plib-pad'));

    document.body.appendChild(root);

    /* فتح الكتب من مستوى الـdocument (بعض سكربتات الصفحة بتوقف انتشار الكليك) */
    if (!window.__plibDeleg) {
      window.__plibDeleg = 1;
      document.addEventListener('click', function (e) {
        var t = e.target;
        var hit = (t && t.closest) ? t.closest('#plib .plib-open') : null;
        if (!hit) return;
        var card = hit.closest ? hit.closest('.plib-book') : null;
        var name = card ? card.getAttribute('data-name') : '';
        var bk = null;
        for (var i = 0; i < BOOKS.length; i++) if (BOOKS[i].title === name) bk = BOOKS[i];
        if (!bk || bk.soon) return;
        e.preventDefault(); e.stopPropagation();
        openBook(bk);
      }, true);
    }

    var pill = document.createElement('button');
    pill.id = 'plib-pill';
    pill.type = 'button';
    pill.textContent = 'المكتبة';
    pill.addEventListener('click', function () { root.classList.add('on'); pill.style.display = 'none'; });
    document.body.appendChild(pill);
    var show = function () { pill.style.display = (root.classList.contains('on') ? 'none' : 'block'); };
    setInterval(show, 500);
    show();

    return root;
  }

  function openBook(b) {
    var lib = document.getElementById('plib');
    if (lib) lib.classList.remove('on');
    try {
      if (b.api === 'noor' && window.NoorSection) return window.NoorSection.openStudent();
      if (b.api === 'tajweed' && window.TajweedSection) return window.TajweedSection.openStudent();
      if (b.api === 'salam' && window.SalamGame) return window.SalamGame.studentOpen();
      if (b.api === 'qasas' && window.Qasas && window.Qasas.open) return window.Qasas.open();
      if (b.api === 'arbaeen' && window.Arbaeen && window.Arbaeen.open) return window.Arbaeen.open();
      if (b.api === 'quiz' && window.openQuiz) return window.openQuiz();
      if (b.api === 'mushaf') return openMushaf();
      if (b.api === 'adab') return openAdab();
    } catch (e) {}
    if (b.note) { if (lib) lib.classList.add('on'); return; }
  }


  /* ===== غلاف داخلي بهوية المكتبة (عنابي + ذهبي) ===== */
  function ovShell(id, title, sub) {
    var ov = document.getElementById(id);
    if (ov) return ov;
    ov = el('div', 'plib-ov');
    ov.id = id;
    ov.innerHTML = '<div class="plib-sheet"><div class="plib-shead">' +
      '<div class="plib-sh1"><b>' + title + '</b><small>' + sub + '</small></div>' +
      '<button class="plib-x" type="button" aria-label="إغلاق">✕</button></div>' +
      '<div class="plib-sbody"></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      var x = (e.target && e.target.closest) ? e.target.closest('.plib-x') : null;
      if (e.target !== ov && !x) return;
      ov.classList.remove('on');
      if (typeof ov.__onClose === 'function') { try { ov.__onClose(); } catch (er) {} }
    });
    return ov;
  }

  function arNum2(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function pad3(n) { n = String(n); while (n.length < 3) n = '0' + n; return n; }
  function esc2(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }

  /* ===== آداب الإسلام للتلميذ: نفس بطاقات المعلمة بمصادرها، من غير أدوات معلمة ===== */
  function openAdab() {
    var ov = ovShell('plibAdab', 'آداب الإسلام', 'سنن وأدعية الأطفال · كل بند مكتوب مصدره');
    var body = ov.querySelector('.plib-sbody');
    var mount = function () {
      var wrap = document.getElementById('adabCard');
      if (!wrap) return false;
      if (wrap.parentNode !== body) body.appendChild(wrap);
      wrap.style.display = '';
      return true;
    };
    if (!mount()) {
      body.innerHTML = '<div class="plib-load">بنجهّز آداب الإسلام… لحظة</div>';
      var tries = 0;
      (function again() {
        if (mount()) { body.querySelectorAll('.plib-load').forEach(function (x) { x.remove(); }); return; }
        if (tries++ < 20) return setTimeout(again, 400);
        body.innerHTML = '<div class="plib-load">القسم مش جاهز دلوقتي — اقفل وافتحه تاني.</div>';
      })();
    }
    ov.__onClose = function () {
      var w = document.getElementById('adabCard');
      var p = document.getElementById('adabPlayer');
      if (p) { try { p.pause(); } catch (e) {} }
      if (w) { w.style.display = 'none'; document.body.appendChild(w); }
    };
    ov.classList.add('on');
  }

  /* ===== المصحف والتلاوة للتلميذ: نص المصحف + تلاوة العفاسي ===== */
  var RECITE = 'https://everyayah.com/data/Alafasy_128kbps/';

  function mushafReady(cb) {
    var S = window.SURAH_DATA && window.SURAH_DATA.surahs;
    if (S && S[1]) { cb(); return; }
    if (window.needSalamData) { window.needSalamData(cb); return; }
    var n = 0;
    (function w() { if ((window.SURAH_DATA && window.SURAH_DATA.surahs && window.SURAH_DATA.surahs[1]) || n++ > 60) return cb(); setTimeout(w, 500); })();
  }

  function openMushaf() {
    var ov = ovShell('plibMushaf', 'المصحف والتلاوة', 'نص المصحف · تلاوة مشاري العفاسي');
    var body = ov.querySelector('.plib-sbody');
    ov.classList.add('on');
    if (body.getAttribute('data-ready')) return;
    body.innerHTML = '<div class="plib-load"><span class="plib-spin"></span>بنجهّز المصحف… لحظة</div>';
    mushafReady(function () {
      var S = window.SURAH_DATA.surahs;
      var opts = '';
      for (var n = 1; n <= 114; n++) {
        var s = S[n];
        if (s) opts += '<option value="' + n + '">' + arNum2(n) + '. سورة ' + esc2(s.name) + '</option>';
      }
      body.innerHTML = '<div class="plib-mbar"><select id="plibMSel" aria-label="اختر السورة">' + opts + '</select></div>' +
        '<div class="plib-mlist" id="plibMList"></div>' +
        '<div class="plib-mnote">النص: مصحف المدينة من Quran.com · التلاوة: مشاري راشد العفاسي عبر EveryAyah.</div>' +
        '<audio id="plibMAudio" preload="none"></audio>';
      body.setAttribute('data-ready', '1');
      body.querySelector('#plibMSel').addEventListener('change', function () { renderSurah(+this.value); });
      body.querySelector('#plibMList').addEventListener('click', function (e) {
        var b = (e.target && e.target.closest) ? e.target.closest('.plib-play') : null;
        if (!b) return;
        playAyah(+b.getAttribute('data-s'), +b.getAttribute('data-a'));
      });
      renderSurah(1);
    });
    ov.__onClose = function () {
      var au = document.getElementById('plibMAudio');
      if (au) { try { au.pause(); } catch (e) {} }
    };
  }

  function renderSurah(n) {
    var S = window.SURAH_DATA.surahs, s = S[n], list = document.getElementById('plibMList');
    if (!s || !list) return;
    var h = '<div class="plib-mhead">سورة ' + esc2(s.name) + ' · ' + arNum2(s.versesCount) + ' آية</div>';
    for (var i = 0; i < s.verses.length; i++) {
      var v = s.verses[i];
      h += '<div class="plib-ayah" data-a="' + v.n + '">' +
        '<span class="plib-ayn">' + arNum2(v.n) + '</span>' +
        '<div class="plib-ayt">' + esc2(v.text) + '</div>' +
        '<button class="plib-play" type="button" data-s="' + n + '" data-a="' + v.n + '" aria-label="اسمع الآية">▶</button></div>';
    }
    list.innerHTML = h;
    list.scrollTop = 0;
  }

  function playAyah(s, a) {
    var au = document.getElementById('plibMAudio');
    if (!au) return;
    var all = document.querySelectorAll('#plibMList .plib-play');
    for (var i = 0; i < all.length; i++) { all[i].textContent = '▶'; all[i].classList.remove('on'); }
    var btn = document.querySelector('#plibMList .plib-play[data-a="' + a + '"]');
    var key = s + ':' + a;
    if (au.getAttribute('data-cur') === key && !au.paused) { au.pause(); return; }
    au.src = RECITE + pad3(s) + pad3(a) + '.mp3';
    au.setAttribute('data-cur', key);
    if (btn) { btn.textContent = '⏸'; btn.classList.add('on'); }
    au.onended = function () { if (btn) { btn.textContent = '▶'; btn.classList.remove('on'); } };
    var p = au.play();
    if (p && p.catch) p.catch(function () { if (btn) { btn.textContent = '▶'; btn.classList.remove('on'); } });
  }

  function joinVisible() {
    var j = document.getElementById('joinBtn') || document.getElementById('sName') || document.getElementById('sCode');
    if (!j) return false;
    var r = j.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function ready() {
    var tries = 0;
    (function wait() {
      var anyBtn = document.querySelector('#noorStuBtn,#tjStuBtn,#qsStuBtn,#salamStuBtn');
      if (document.getElementById('plib')) return;                       // اتبنت خلاص
      if (!anyBtn) { if (tries++ < 240) return setTimeout(wait, 500); return; }
      var root = build();
      root.classList.add('on');
      try {
        var q = new URLSearchParams(location.search).get('open');
        if (q) { var bk = BOOKS.filter(function (x) { return x.id === q; })[0]; if (bk) setTimeout(function () { openBook(bk); }, 1200); }
      } catch (e) {}
    })();
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(ready, 600);
  else window.addEventListener('load', function () { setTimeout(ready, 600); });
})();
