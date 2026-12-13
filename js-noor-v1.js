/* js-noor-v1.js — قسم «نور البيان» (منهج تأسيس القراءة والكتابة وترتيل القرآن)
   المحتوى كله من كتاب «نور البيان في تعليم القراءة وترتيل القرآن» (ملف المعلمة، ٩٨ صفحة).
   كل بند = صفحة من الكتاب بصورتها، مفيش نص ديني مكتوب من عندنا. */
(function () {
  'use strict';

  var BASE = /\/t\//.test(location.pathname) ? '../' : '';
  var D = window.NOOR_DATA || null;
  if (!D || !D.lessons) return;

  function arNum(n) {
    var d = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
    return String(n).replace(/\d/g, function (c) { return d[+c]; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function pad3(n) { return ('00' + n).slice(-3); }

  var CSS = ''
    + '#noorCard{font-family:inherit;color:#1f3a35}'
    + '#noorCard .noor-bar{position:sticky;top:0;z-index:5;background:rgba(252,253,246,.98);'
    + 'padding:8px 2px 6px;border-bottom:1px solid #e6eddd}'
    + '#noorCard .noor-scroll{display:flex;gap:6px;overflow-x:auto;overflow-y:hidden;padding-bottom:6px;-webkit-overflow-scrolling:touch}'
    + '#noorCard .noor-scroll::-webkit-scrollbar{height:4px}'
    + '#noorCard .noor-scroll::-webkit-scrollbar-thumb{background:#c9d8bf;border-radius:4px}'
    + '#noorCard .noor-chip{flex:0 0 auto;border:1px solid #cddcc2;background:#fff;color:#3f5a3a;border-radius:999px;'
    + 'padding:7px 13px;font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer;white-space:nowrap}'
    + '#noorCard .noor-chip.on{background:#2f8f4e;border-color:#2f8f4e;color:#fff}'
    + '#noorCard .noor-count{display:block;font-size:11.5px;font-weight:800;color:#6a817d;margin-top:2px}'
    + '#noorCard .noor-intro{background:#f2f8ee;border:1px solid #d9e8cf;border-radius:16px;padding:11px 13px;'
    + 'font-size:13.5px;line-height:1.85;color:#2f4a3a;margin:8px 0 12px}'
    + '#noorCard .noor-intro b{color:#256b3a}'
    + '#noorCard .noor-card{background:#fff;border:1px solid #dbe7d2;border-radius:18px;padding:10px;margin:0 0 12px;'
    + 'box-shadow:0 8px 20px rgba(35,80,45,.06)}'
    + '#noorCard .noor-card.hide{display:none}'
    + '#noorCard .noor-top{display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap}'
    + '#noorCard .noor-unit{font-size:11.5px;font-weight:800;color:#fff;background:#2f8f4e;border-radius:999px;padding:4px 10px}'
    + '#noorCard .noor-page{font-size:11.5px;font-weight:800;color:#6a817d;background:#f1f5ec;border-radius:999px;padding:4px 9px;margin-inline-start:auto}'
    + '#noorCard .noor-h{font-size:16.5px;font-weight:800;color:#1e2f2c;margin:0 0 2px;line-height:1.35}'
    + '#noorCard .noor-sub{font-size:13px;color:#4b6b57;font-weight:700;margin:0 0 8px;line-height:1.6}'
    + '#noorCard .noor-pic{display:block;width:100%;border-radius:14px;border:1px solid #e3ecdb;background:#fafdf6;cursor:zoom-in}'
    + '#noorView{position:fixed;inset:0;z-index:900;display:none;background:rgba(18,26,22,.94);padding:10px;'
    + 'padding-top:calc(10px + env(safe-area-inset-top));padding-bottom:calc(10px + env(safe-area-inset-bottom))}'
    + '#noorView.on{display:flex;flex-direction:column;gap:8px}'
    + '#noorView .noor-vtop{display:flex;align-items:center;gap:8px;color:#fff;font-weight:800;font-size:14px}'
    + '#noorView .noor-vtop span{flex:1}'
    + '#noorView button{border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.14);color:#fff;'
    + 'border-radius:12px;padding:8px 14px;font-family:inherit;font-weight:800;font-size:14px;cursor:pointer}'
    + '#noorView .noor-vimg{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:auto}'
    + '#noorView .noor-vimg img{max-width:100%;max-height:100%;border-radius:10px;background:#fff}'
    + '@media(max-width:720px){#noorCard .noor-h{font-size:15.5px}}';

  function build() {
    if (document.getElementById('noorCard')) return;
    var st = document.createElement('style');
    st.id = 'noorCss';
    st.textContent = CSS;
    document.head.appendChild(st);

    var wrap = document.createElement('div');
    wrap.id = 'noorCard';
    wrap.style.display = 'none';

    var units = [];
    for (var i = 0; i < D.lessons.length; i++) {
      if (units.indexOf(D.lessons[i][0]) < 0) units.push(D.lessons[i][0]);
    }

    var bar = '<div class="noor-bar"><div class="noor-scroll" id="noorBar">' +
      '<button class="noor-chip on" type="button" data-u="*">الكل</button>';
    for (var u = 0; u < units.length; u++) {
      bar += '<button class="noor-chip" type="button" data-u="' + esc(units[u]) + '">' + esc(units[u]) + '</button>';
    }
    bar += '</div><span class="noor-count" id="noorCount"></span></div>';

    var html = bar +
      '<div class="noor-intro"><b>' + esc(D.book) + '</b><br>' +
      'منهج تأسيس القراءة والكتابة للأطفال، سبع وحدات: الحركات، المدود، السكون، التنوين، الشدة، ' +
      'أحكام ترتيل القرآن، الرسم القرآني والإملائي. كل بند هنا صفحة من الكتاب بصورتها، ' +
      'وعليها توجيه المعلمة المكتوب في الكتاب. المصدر: ملف المعلمة (' + arNum(D.pages) + ' صفحة).</div>';

    for (var k = 0; k < D.lessons.length; k++) {
      var L = D.lessons[k];
      var p = L[3];
      html += '<article class="noor-card" data-u="' + esc(L[0]) + '" data-p="' + p + '">' +
        '<div class="noor-top"><span class="noor-unit">' + esc(L[0]) + '</span>' +
        '<span class="noor-page">صفحة ' + arNum(p - 1) + '</span></div>' +
        '<h3 class="noor-h">' + esc(L[1]) + '</h3>' +
        (L[2] ? '<p class="noor-sub">' + esc(L[2]) + '</p>' : '') +
        '<img class="noor-pic" loading="lazy" alt="صفحة ' + arNum(p - 1) + ' من ' + esc(D.book) + '" ' +
        'src="' + esc(BASE + 'img/noor/p' + pad3(p) + '.jpg') + '">' +
        '</article>';
    }
    wrap.innerHTML = html;
    document.body.appendChild(wrap);

    function count() {
      var shown = wrap.querySelectorAll('.noor-card:not(.hide)').length;
      var el = document.getElementById('noorCount');
      if (el) el.textContent = arNum(shown) + ' من ' + arNum(D.lessons.length) + ' بند';
    }
    count();

    wrap.addEventListener('click', function (e) {
      var chip = e.target.closest ? e.target.closest('.noor-chip') : null;
      if (chip) {
        var u = chip.getAttribute('data-u');
        var chips = wrap.querySelectorAll('.noor-chip');
        for (var c = 0; c < chips.length; c++) chips[c].classList.remove('on');
        chip.classList.add('on');
        var cards = wrap.querySelectorAll('.noor-card');
        for (var j = 0; j < cards.length; j++) {
          var show = (u === '*') || (cards[j].getAttribute('data-u') === u);
          if (show) cards[j].classList.remove('hide'); else cards[j].classList.add('hide');
        }
        count();
        var body = wrap.parentNode;
        if (body && body.scrollTo) body.scrollTo(0, 0);
        return;
      }
      var img = e.target.closest ? e.target.closest('.noor-pic') : null;
      if (img) openViewer(img);
    });
  }

  /* ===== عارض الصفحة بالحجم الكامل ===== */
  var viewIdx = -1;
  function ensureViewer() {
    if (document.getElementById('noorView')) return;
    var v = document.createElement('div');
    v.id = 'noorView';
    v.innerHTML = '<div class="noor-vtop"><span id="noorVTitle">صفحة</span>' +
      '<button type="button" id="noorVClose">✕</button></div>' +
      '<div class="noor-vimg"><img id="noorVImg" alt=""></div>' +
      '<div class="noor-vtop" style="justify-content:space-between">' +
      '<button type="button" id="noorVPrev">◀ السابق</button>' +
      '<button type="button" id="noorVNext">التالي ▶</button></div>';
    document.body.appendChild(v);
    v.addEventListener('click', function (e) { if (e.target === v) close(); });
    document.getElementById('noorVClose').addEventListener('click', close);
    document.getElementById('noorVPrev').addEventListener('click', function () { step(-1); });
    document.getElementById('noorVNext').addEventListener('click', function () { step(1); });
  }
  function openViewer(img) {
    ensureViewer();
    var card = img.closest('.noor-card');
    viewIdx = +card.getAttribute('data-p');
    paint();
    document.getElementById('noorView').classList.add('on');
  }
  function step(d) {
    var i = viewIdx + d;
    while (i >= 3 && i <= 96) {
      var has = document.querySelector('.noor-card[data-p="' + i + '"]');
      if (has) { viewIdx = i; paint(); return; }
      i += d;
    }
  }
  function paint() {
    var card = document.querySelector('.noor-card[data-p="' + viewIdx + '"]');
    if (!card) return;
    document.getElementById('noorVImg').src = BASE + 'img/noor/p' + pad3(viewIdx) + '.jpg';
    var h = card.querySelector('.noor-h');
    document.getElementById('noorVTitle').textContent = (h ? h.textContent : '') + ' — صفحة ' + arNum(viewIdx - 1);
  }
  function close() {
    var v = document.getElementById('noorView');
    if (v) v.classList.remove('on');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
  setTimeout(build, 400);
  setTimeout(build, 1500);

  /* ===== زرار «نور البيان» في صفحة التلميذ ===== */
  var STU_CSS = '#noorStuOv{position:fixed;inset:0;z-index:820;display:none;background:rgba(18,28,24,.62);padding:10px}'
    + '#noorStuOv.on{display:flex;align-items:flex-start;justify-content:center}'
    + '#noorStuSheet{width:min(760px,100%);max-height:100%;overflow:auto;background:#fbfdf4;border-radius:20px;box-shadow:0 20px 50px rgba(0,0,0,.35)}'
    + '#noorStuHead{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:10px 12px;background:#1f4d45;color:#fff;font-weight:800;font-size:17px;border-radius:20px 20px 0 0}'
    + '#noorStuHead b{flex:1;font-family:inherit}'
    + '#noorStuHead button{border:0;background:rgba(255,255,255,.18);color:#fff;font-size:18px;width:34px;height:34px;border-radius:10px;cursor:pointer;font-family:inherit}'
    + '#noorStuBody{padding:10px}';

  function stuShell() {
    var ov = document.getElementById('noorStuOv');
    if (ov) return ov;
    var st = document.createElement('style'); st.id = 'noorStuCss'; st.textContent = STU_CSS;
    document.head.appendChild(st);
    ov = document.createElement('div');
    ov.id = 'noorStuOv';
    ov.innerHTML = '<div id="noorStuSheet"><div id="noorStuHead"><b>نور البيان</b>' +
      '<button type="button" id="noorStuX" aria-label="إغلاق">✕</button></div><div id="noorStuBody"></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.id === 'noorStuX') closeStu();
    });
    return ov;
  }
  function openStu() {
    build();
    var ov = stuShell();
    var wrap = document.getElementById('noorCard'), body = document.getElementById('noorStuBody');
    if (!wrap || !body) return;
    body.appendChild(wrap);
    wrap.style.display = '';
    ov.classList.add('on');
  }
  function closeStu() {
    var ov = document.getElementById('noorStuOv'), wrap = document.getElementById('noorCard');
    if (ov) ov.classList.remove('on');
    if (wrap) { wrap.style.display = 'none'; document.body.appendChild(wrap); }
  }
  function injectStudentBtn() {
    var head = document.querySelector('.student .stu-head');
    if (!head) return;
    var b = document.getElementById('noorStuBtn');
    if (!b) {
      b = document.createElement('button');
      b.id = 'noorStuBtn';
      b.type = 'button';
      b.className = 'ar-stu-cta';
      b.innerHTML = '<span class="ico">🌱</span><span>نور البيان<small>منهج القراءة والكتابة</small></span>';
      if(!b.__wired){ b.addEventListener('click', openStu); b.__wired=1; }
    }
    var anchor = document.querySelector('#qsStuBtn') || document.querySelector('#salamStuBtn');
    if (anchor && anchor.parentNode) {
      if (b.previousSibling !== anchor) anchor.parentNode.insertBefore(b, anchor.nextSibling);
    } else if (b.parentNode !== head.parentNode) {
      head.parentNode.insertBefore(b, head.nextSibling);
    }
  }
  function patchRenders() {
    if (window.renderStudent && !window.renderStudent.__noor) {
      var rs = window.renderStudent;
      window.renderStudent = function (root, code) { rs(root, code); injectStudentBtn(); };
      window.renderStudent.__noor = 1;
    }
  }
  patchRenders();
  document.addEventListener('DOMContentLoaded', patchRenders);
  [500, 900, 1600, 2600].forEach(function (t) { setTimeout(injectStudentBtn, t); });

  if (!window.__noorDeleg) { window.__noorDeleg = 1; document.addEventListener('click', function (e) { var t = e.target && e.target.closest ? e.target.closest('#noorStuBtn') : null; if (t) { e.preventDefault(); openStu(); } }, true); }
  window.NoorSection = { build: build, openStudent: openStu };
})();
