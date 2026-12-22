/* preview-library.js — نسخة تجريبية: صفحة رئيسية بشكل «مكتبة كتب»
   بتشتغل فوق التطبيق الأصلي من غير ما تلمس أي كود فيه:
   كل زر «افتح» بيدوس على نفس الزر الأصلي بتاع القسم. */
(function () {
  'use strict';

  var BOOKS = [
    { id: 'mushaf', title: 'المصحف والتلاوة',   cover: 'المصحف<br>والتلاوة', meta: 'في لوحة المعلمة', note: true },
    { id: 'tj',     title: 'التجويد وأحكامه',   cover: 'التجويد<br>الميسّر', meta: 'أحد عشر درسًا', api: 'tajweed' },
    { id: 'noor',   title: 'نور البيان',        cover: 'نور<br>البيان',   meta: '٩٤ صفحة', api: 'noor' },
    { id: 'salam',  title: 'سلم الآيات',        cover: 'سلم<br>الآيات',   meta: 'لعبة ترتيب الآيات', api: 'salam' },
    { id: 'qs',     title: 'قصص الأنبياء',      cover: 'قصص<br>الأنبياء', meta: '٢٥ قصة', api: 'qasas' },
    { id: 'quiz',   title: 'المسابقات',         cover: 'المسابقات',       meta: 'أسئلة وأجوبة', api: 'quiz' },
    { id: 'arb',    title: 'الأربعين النووية',  cover: 'الأربعين<br>النووية', meta: '٤٢ حديثًا', api: 'arbaeen' },
    { id: 'adab',   title: 'آداب الإسلام',      cover: 'آداب<br>الإسلام', meta: 'في لوحة المعلمة', note: true },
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
    } catch (e) {}
    if (b.note) { if (lib) lib.classList.add('on'); return; }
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
