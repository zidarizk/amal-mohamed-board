/* js-nav-v1.js — صف الأقسام الرئيسية في أعلى السبورة
   كل الأقسام في صف واحد بلون ذهبي واحد، وكل قسم رئيسي بيفتح أقسامه الفرعية جواه. */
(function () {
  'use strict';

  var GOLD = 'linear-gradient(135deg,#f6cf6b,#e3a92c)';
  var SECTIONS = [
    { id: 'quran', label: 'القرآن الكريم', ico: '📖', go: 'pages' },
    { id: 'ask', label: 'الأسئلة والأجوبة', ico: '❓', dom: '#qCard', big: 1 },
    { id: 'salam', label: 'سلم الآيات', ico: '🪜', orig: '#salamBtn' },
    { id: 'quiz', label: 'المسابقات', ico: '🏆', orig: '#quizBtn' },
    { id: 'arbaeen', label: 'الأربعين النووية', ico: '🕌', orig: '#arBtn' },
    { id: 'adab', label: 'آداب الإسلام', ico: '🤲', dom: '#adabCard', sub: 'سنن وأدعية الأطفال، وكل بند مكتوب مصدره' },
    { id: 'qasas', label: 'قصص الأنبياء', ico: '🌿', orig: '#qsBtn' },
    { id: 'seerah', label: 'السيرة والصحابة', ico: '📜', orig: '#srBtn' },
    { id: 'noor', label: 'نور البيان', ico: '🌱', dom: '#noorCard', sub: 'منهج تأسيس القراءة والكتابة للأطفال' },
    { id: 'tajweed', label: 'التجويد', ico: '📚', dom: '#tajweedCard', sub: 'دروس التجويد و١٣٠ سؤال بمصادرها' }
  ];

  var CSS = ''
    + '.secbar{flex-basis:100%;display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;'
    + 'overflow:visible;padding:2px 0 4px}'
    + '.secbar .sec-btn{flex:1 1 30%;min-width:0;display:inline-flex;align-items:center;gap:6px;cursor:pointer;'
    + 'padding:9px 13px;border-radius:14px;border:2px solid #fff;'
    + 'background:' + GOLD + ';color:#4a3405;font-family:inherit;font-weight:800;font-size:16px;line-height:1;'
    + 'box-shadow:0 6px 16px rgba(210,160,40,.3);white-space:normal;text-align:center;justify-content:center;'
    + 'transition:transform .1s,filter .1s;max-width:100%;min-height:46px;line-height:1.25}'
    + '.secbar .sec-btn:hover{filter:brightness(1.04)}'
    + '.secbar .sec-btn:active{transform:scale(.97)}'
    + '.secbar .sec-btn .ico{font-size:19px}'
    + '.secbar .sec-btn.on{outline:3px solid #17806c;outline-offset:2px}'
    + '.secbar .sec-btn.big{background:linear-gradient(135deg,#2fb59a,#17806c);color:#fff;font-size:16px;padding:10px 16px;box-shadow:0 8px 20px rgba(23,128,108,.32)}'
    + '.secbar .sec-btn.big .ico{font-size:24px}'
    /* غلاف الأقسام الفرعية */
    + '.nav-ovl{position:fixed;inset:0;z-index:430;display:none;background:rgba(30,42,38,.55);padding:12px;'
    + 'padding-top:calc(12px + env(safe-area-inset-top));padding-bottom:calc(12px + env(safe-area-inset-bottom))}'
    + '.nav-ovl.on{display:flex;align-items:center;justify-content:center}'
    + '.nav-sheet{width:min(720px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden;'
    + 'border-radius:24px;box-shadow:0 24px 60px rgba(0,0,0,.3);background:linear-gradient(180deg,#fdf6e6 0%,#f9edd6 55%,#f4e6cd 100%)}'
    + '.nav-head{display:flex;align-items:center;gap:10px;padding:10px 14px;background:linear-gradient(135deg,#1f4d45,#2a6157);color:#fff}'
    + '.nav-head b{flex:1;font-size:19px;font-weight:800}'
    + '.nav-head small{display:block;font-size:12.5px;color:#d8ece6;font-weight:700}'
    + '.nav-x{flex:none;width:38px;height:38px;border-radius:12px;cursor:pointer;background:rgba(255,255,255,.16);'
    + 'color:#fff;border:1px solid rgba(255,255,255,.35);font-size:19px;font-weight:800;font-family:inherit}'
    + '.nav-body{padding:12px;overflow:auto;display:flex;flex-direction:column;gap:10px}'
    + '.nav-sub{display:flex;align-items:center;gap:12px;text-align:right;padding:14px;border-radius:18px;'
    + 'border:1px solid #dcefe8;background:#fff;box-shadow:0 10px 28px rgba(23,80,68,.10);cursor:pointer;font-family:inherit}'
    + '.nav-sub.soon{opacity:.6;cursor:default}'
    + '.nav-sub .t{flex:1;min-width:0}'
    + '.nav-sub .t b{display:block;font-size:17px;color:#1e2f2c}'
    + '.nav-sub .t span{font-size:13px;color:#6a817d;font-weight:700}'
    + '.nav-sub .tag{font-size:12px;font-weight:800;color:#17806c;background:#e4f6f1;border-radius:999px;padding:4px 10px}'
    + '@media(max-width:720px){.secbar{gap:7px}.secbar .sec-btn{font-size:13.5px;padding:8px 11px;border-width:2px;border-radius:12px}'
    + '.secbar .sec-btn.big{font-size:14.5px;padding:9px 13px}'
    + '.secbar .sec-btn .ico{font-size:17px}'
    + '.nav-ovl{padding:0}.nav-sheet{border-radius:0;max-height:100%;height:100%}}';

  function el(id) { return document.getElementById(id); }
  function styleOnce() {
    if (el('navStyle')) return;
    var s = document.createElement('style');
    s.id = 'navStyle';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ===== غلاف الأقسام الفرعية ===== */
  function ensureSheet() {
    if (el('navOv')) return;
    var ov = document.createElement('div');
    ov.className = 'nav-ovl'; ov.id = 'navOv';
    ov.innerHTML = '<div class="nav-sheet"><div class="nav-head">' +
      '<div style="flex:1"><b id="navTitle">قسم</b><small id="navSubT">الأقسام الفرعية</small></div>' +
      '<button class="nav-x" id="navX" type="button">✕</button></div>' +
      '<div class="nav-body" id="navBody"></div></div>';
    document.body.appendChild(ov);
    el('navX').addEventListener('click', function () { ov.classList.remove('on'); });
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.classList.remove('on'); });
  }

  function openSheet(sec) {
    ensureSheet();
    el('navTitle').textContent = sec.label;
    el('navSubT').textContent = 'أقسام ' + sec.label;
    var h = '';
    for (var i = 0; i < sec.subs.length; i++) {
      var s = sec.subs[i];
      h += '<button class="nav-sub' + (s.soon ? ' soon' : '') + '" type="button" data-i="' + i + '">' +
        '<span class="t"><b>' + s.t + '</b><span>' + s.d + '</span></span>' +
        '<span class="tag">' + (s.soon ? 'قريبًا' : 'افتح') + '</span></button>';
    }
    el('navBody').innerHTML = h;
    var btns = el('navBody').querySelectorAll('.nav-sub');
    for (var k = 0; k < btns.length; k++) {
      btns[k].addEventListener('click', function () {
        var s = sec.subs[+this.getAttribute('data-i')];
        if (s.soon) return;
        if (s.go === 'board') {
          el('navOv').classList.remove('on');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
    el('navOv').classList.add('on');
  }

  /* ===== غلاف بيستضيف كارت موجود في الصفحة (زي كارت الأسئلة) ===== */
  var DOM_HOME = {};
  function ensureDomSheet() {
    if (el('domOv')) return;
    var ov = document.createElement('div');
    ov.className = 'nav-ovl'; ov.id = 'domOv';
    ov.innerHTML = '<div class="nav-sheet"><div class="nav-head">' +
      '<div style="flex:1"><b id="domTitle">قسم</b><small id="domSub">افتح، واسأل، وشوف إجابات التلاميذ</small></div>' +
      '<button class="nav-x" id="domX" type="button">✕</button></div>' +
      '<div class="nav-body" id="domBody"></div></div>';
    document.body.appendChild(ov);
    var close = function () {
      ov.classList.remove('on');
      var body = el('domBody');
      while (body.firstChild) {
        var n = body.firstChild;
        var home = DOM_HOME[n.id];
        if (home) { home.appendChild(n); n.style.display = 'none'; }
        else body.removeChild(n);
      }
    };
    el('domX').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  }
  function openDomSheet(sec) {
    ensureDomSheet();
    var node = document.querySelector(sec.dom);
    if (!node) return;
    if (!DOM_HOME[node.id]) {
      var holder = document.createElement('div');
      holder.id = 'domHome-' + node.id;
      holder.style.display = 'none';
      node.parentNode.insertBefore(holder, node);
      DOM_HOME[node.id] = holder;
    }
    el('domTitle').textContent = sec.label;
    var sb = el('domSub'); if (sb) sb.textContent = sec.sub || 'افتح، واسأل، وشوف إجابات التلاميذ';
    el('domBody').appendChild(node);
    node.style.display = '';
    el('domOv').classList.add('on');
  }

  /* ===== بناء الصف ===== */
  function build() {
    var bar = document.querySelector('.topbar .inner');
    if (!bar) return;
    styleOnce();
    var row = bar.querySelector('.secbar');
    if (!row) {
      row = document.createElement('div');
      row.className = 'secbar';
      row.id = 'secbar';
      var brand = bar.querySelector('.brand');
      if (brand && brand.nextSibling) bar.insertBefore(row, brand.nextSibling);
      else bar.insertBefore(row, bar.firstChild);
    }
    for (var i = 0; i < SECTIONS.length; i++) {
      var sec = SECTIONS[i];
      if (row.querySelector('[data-sec="' + sec.id + '"]')) continue;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sec-btn' + (sec.big ? ' big' : '');
      b.setAttribute('data-sec', sec.id);
      b.innerHTML = '<span class="ico">' + sec.ico + '</span> ' + sec.label;
      (function (sec, b) {
        b.addEventListener('click', function () {
          var all = row.querySelectorAll('.sec-btn');
          for (var j = 0; j < all.length; j++) all[j].classList.remove('on');
          b.classList.add('on');
          if (sec.go === 'pages') {
            if (window.QuranShowView) window.QuranShowView('pages');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }
          if (sec.dom) { openDomSheet(sec); return; }
          if (sec.orig) {
            var o = document.querySelector(sec.orig);
            if (o) { o.click(); return; }
          }
          openSheet(sec);
        });
      })(sec, b);
      row.appendChild(b);
    }
    /* إخفاء زرار المسابقات القديم من صف الأدوات (بقى في صف الأقسام) */
    var olds = ['#quizBtn', '#salamBtn', '#arBtn', '#qsBtn', '#asBtn'];
    for (var q = 0; q < olds.length; q++) {
      var o = document.querySelector(olds[q]);
      if (o && !o.dataset.moved) { o.style.display = 'none'; o.dataset.moved = '1'; }
    }
  }

  function patch() {
    if (window.renderTeacher && !window.renderTeacher.__nav) {
      var rt = window.renderTeacher;
      window.renderTeacher = function (root) { rt(root); build(); };
      window.renderTeacher.__nav = 1;
    }
    build();
  }

  document.addEventListener('DOMContentLoaded', patch);
  patch();
  setTimeout(patch, 300);
  setTimeout(patch, 1200);

  window.BoardNav = { build: build, openSheet: function (id) {
    for (var i = 0; i < SECTIONS.length; i++) if (SECTIONS[i].id === id) openSheet(SECTIONS[i]);
  } };
})();
