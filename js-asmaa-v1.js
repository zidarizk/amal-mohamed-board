/* js-asmaa-v1.js — قسم «أسماء الله الحسنى»: قائمة الأحاديث + الشرح الكتابي والصوتي + اختبار بعد كل حديث
   المحتوى كله من js-asmaa-data.js (نص الاسم من أسماء الله الحسنى، والشرح من شرح ابن دقيق العيد).
   الصوت: ملفات mp3 بصوت راجل، بتتحمّل عند الطلب. */
(function () {
  'use strict';

  var ARB_BASE = (function () {
    try {
      var s = document.currentScript || document.querySelector('script[src*="js-asmaa-v1.js"]');
      if (s && s.src) return s.src.slice(0, s.src.lastIndexOf('/') + 1);
    } catch (e) {}
    return '';
  })();
  var DATA = window.ASMAA;
  if (!DATA) return;

  var D = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  function el(id) { return document.getElementById(id); }
  function byN(n) { for (var i = 0; i < DATA.items.length; i++) if (DATA.items[i].n === n) return DATA.items[i]; return null; }
  function hasAudio(it) { return !!(it && it.audio); }

  /* ===== حالة التشغيل ===== */
  var AUD = null, AUD_IT = null, AUD_TIMER = null;
  var QSTATE = {};   /* { qIndex: {picked, ok} } */
  var CUR = null;    /* الاسم المفتوح */

  function stopAudio() {
    if (AUD_TIMER) { clearInterval(AUD_TIMER); AUD_TIMER = null; }
    if (AUD) { try { AUD.pause(); } catch (e) {} }
    AUD = null; AUD_IT = null;
  }

  /* ===== بناء الغلاف ===== */
  function ensureOverlay() {
    if (el('asOv')) return;
    var ov = document.createElement('div');
    ov.className = 'ar-ovl';
    ov.id = 'asOv';
    ov.innerHTML =
      '<div class="ar-sheet">' +
        '<div class="ar-head">' +
          '<button class="ar-back" id="asBack" type="button" hidden aria-label="رجوع">→</button>' +
          '<div class="ar-h1"><b>الأربعون النووية</b><small id="asSub">شرح صوتي وكتابي + اختبار بعد كل حديث</small></div>' +
          '<button class="ar-x" id="asX" type="button" aria-label="إغلاق">✕</button>' +
        '</div>' +
        '<div class="ar-body" id="asBody"></div>' +
      '</div>';
    document.body.appendChild(ov);
    el('asX').addEventListener('click', close);
    el('asBack').addEventListener('click', function () { openList(); });
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  }

  function close() {
    stopAudio();
    var ov = el('asOv');
    if (ov) ov.classList.remove('on');
  }

  function open() {
    ensureOverlay();
    openList();
    el('asOv').classList.add('on');
  }

  /* ===== القائمة ===== */
  function openList() {
    stopAudio();
    CUR = null;
    el('asBack').hidden = true;
    el('asSub').textContent = D(DATA.items.length) + ' من ' + D(DATA.total) + ' اسم جاهز';
    var out = ['<div class="ar-grid">'];
    for (var i = 1; i <= DATA.total; i++) {
      var it = byN(i);
      if (it) {
        out.push('<button class="ar-card" type="button" data-go="' + i + '">' +
          '<span class="n">الاسم ' + D(i) + '</span>' +
          '<span class="t">' + it.title + '</span>' +
          '<span class="m">' + D(it.quiz ? it.quiz.length : 0) + ' أسئلة · ' + (hasAudio(it) ? 'صوت الاسم' : 'شرح كتابي') + '</span>' +
          '</button>');
      } else {
        out.push('<div class="ar-card soon"><span class="n">الاسم ' + D(i) + '</span>' +
          '<span class="t">قريبًا</span><span class="m">لسه بيتجهّز</span></div>');
      }
    }
    out.push('</div>');
    out.push('<div class="ar-note">الشرح من ' + DATA.sharhSource + '</div>');
    el('asBody').innerHTML = out.join('');
    var btns = el('asBody').querySelectorAll('[data-go]');
    for (var k = 0; k < btns.length; k++) {
      btns[k].addEventListener('click', function () { openName(+this.getAttribute('data-go')); });
    }
    el('asBody').scrollTop = 0;
  }

  /* ===== صفحة الاسم ===== */
  function openName(n) {
    var it = byN(n);
    if (!it) return;
    stopAudio();
    CUR = it;
    QSTATE = {};
    el('asBack').hidden = false;
    el('asSub').textContent = 'الاسم ' + D(it.n) + ' من ' + D(DATA.total);

    var h = [];
    h.push('<div class="ar-h">');
    h.push('<div class="ar-badge">الاسم ' + D(it.n) + '</div>');
    h.push('<h3>' + it.title + '</h3>');
    h.push('<div class="ar-matn">' + it.matn + '</div>');
    h.push('<div class="ar-src">' + it.takhrij + ' — ' + DATA.matnSource + '</div>');

    /* الشرح الصوتي */
    if (hasAudio(it)) {
      h.push('<div class="ar-audio" id="asAudio">' +
        '<button class="ar-play" id="asPlay" type="button" aria-label="اسمع الاسم">▶</button>' +
        '<div class="meta"><div class="lbl">اسمع الاسم</div>' +
        '<div class="bar"><i id="asBar"></i></div>' +
        '<div class="tm" id="asTime">دوس على ▶ تسمع الاسم</div></div></div>');
    }

    /* الشرح الكتابي */
    h.push('<div class="ar-sec"><h4>الشرح الكتابي</h4>');
    for (var i = 0; i < it.sharh.length; i++) h.push('<p>' + it.sharh[i] + '</p>');
    h.push('</div>');
    h.push('<div class="ar-ref">الشرح: ' + DATA.sharhSource + '</div>');

    /* الاختبار */
    h.push('<div class="ar-sec" id="asQuizBox"><h4>اختبار سريع — ' + D(it.quiz.length) + ' أسئلة</h4>');
    for (var q = 0; q < it.quiz.length; q++) {
      var qq = it.quiz[q];
      h.push('<div class="ar-q" data-q="' + q + '">');
      h.push('<div class="qh"><span class="qn">' + D(q + 1) + '</span><span>' + qq.q + '</span></div>');
      for (var o = 0; o < qq.opts.length; o++) {
        h.push('<button class="ar-opt" type="button" data-q="' + q + '" data-o="' + o + '">' + qq.opts[o] + '</button>');
      }
      h.push('<div class="ar-why" id="asWhy' + q + '" hidden></div>');
      h.push('</div>');
    }
    h.push('<div class="ar-score" id="asScore">لسه ما جاوبتش — دوس على الإجابة الصح</div>');
    h.push('<button class="ar-again" id="asAgain" type="button">أعد الاختبار</button>');
    h.push('</div>');
    h.push('</div>');

    el('asBody').innerHTML = h.join('');
    el('asBody').scrollTop = 0;

    var opts = el('asBody').querySelectorAll('.ar-opt');
    for (var b = 0; b < opts.length; b++) opts[b].addEventListener('click', onAnswer);
    el('asAgain').addEventListener('click', function () { openName(it.n); });
    if (hasAudio(it)) setupAudio(it);
  }

  /* ===== الاختبار ===== */
  function onAnswer(e) {
    var btn = e.currentTarget;
    var qi = +btn.getAttribute('data-q'), oi = +btn.getAttribute('data-o');
    if (QSTATE[qi]) return;
    var it = CUR, qq = it.quiz[qi];
    var ok = (oi === qq.a);
    QSTATE[qi] = { picked: oi, ok: ok };

    var box = el('asBody').querySelector('.ar-q[data-q="' + qi + '"]');
    var all = box.querySelectorAll('.ar-opt');
    for (var i = 0; i < all.length; i++) {
      all[i].disabled = true;
      if (+all[i].getAttribute('data-o') === qq.a) all[i].classList.add('ok');
    }
    if (!ok) btn.classList.add('no');

    var why = el('asWhy' + qi);
    why.hidden = false;
    why.innerHTML = (ok ? '✅ صح. ' : '❌ الإجابة الصح: ' + qq.opts[qq.a] + '. ') + qq.why;
    try { if (ok) { if (window.sfxCorrect) window.sfxCorrect(); else if (window.sfxPlay) window.sfxPlay('pop'); }
          else { if (window.sfxWrong) window.sfxWrong(); else if (window.sfxPlay) window.sfxPlay('wrong'); } } catch (er) {}
    try { if (window.quizFx) window.quizFx(ok); } catch (er) {}

    var done = 0, right = 0;
    for (var k in QSTATE) { if (QSTATE.hasOwnProperty(k)) { done++; if (QSTATE[k].ok) right++; } }
    var sc = el('asScore');
    if (done === it.quiz.length) {
      sc.innerHTML = 'نتيجتك: ' + D(right) + ' من ' + D(it.quiz.length) +
        (right === it.quiz.length ? ' — ما شاء الله، كله صح 🎉' : ' — راجع الشرح وأعد الاختبار');
    } else {
      sc.innerHTML = 'جاوبت ' + D(done) + ' من ' + D(it.quiz.length) + ' — كمّل';
    }
  }

  /* ===== الصوت ===== */
  function setupAudio(it) {
    var playBtn = el('asPlay');
    if (!playBtn) return;
    playBtn.addEventListener('click', function () {
      if (AUD && AUD_IT === it) {
        if (AUD.paused) { AUD.play().catch(function () {}); }
        else { AUD.pause(); }
        return;
      }
      stopAudio();
      var a = new Audio(ARB_BASE + it.audio);
      a.preload = 'auto';
      AUD = a; AUD_IT = it;
      a.addEventListener('loadedmetadata', function () { tick(); });
      a.addEventListener('timeupdate', tick);
      a.addEventListener('ended', function () {
        if (AUD_TIMER) { clearInterval(AUD_TIMER); AUD_TIMER = null; }
        playBtn.textContent = '▶';
        el('asBar').style.width = '100%';
        el('asTime').textContent = 'تقدر تسمعه تاني';
      });
      a.addEventListener('error', function () {
        el('asAudio').classList.add('busy');
        el('asTime').textContent = 'الصوت مش متاح دلوقتي — جرّب تاني';
        playBtn.disabled = true;
      });
      function tick() {
        if (!AUD || AUD !== a) return;
        var d = a.duration || 0, t = a.currentTime || 0;
        if (d && isFinite(d)) {
          el('asBar').style.width = Math.min(100, (t / d) * 100) + '%';
          el('asTime').textContent = mmss(t) + ' / ' + mmss(d);
        }
        playBtn.textContent = a.paused ? '▶' : '❚❚';
      }
      AUD_TIMER = setInterval(tick, 500);
      var p = a.play();
      if (p && p.catch) p.catch(function () { el('asTime').textContent = 'دوس على ▶ للتشغيل'; });
      tick();
    });
  }

  function mmss(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return D((m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s);
  }

  /* ===== الأزرار في الواجهتين ===== */
  function injectTeacherBtn() {
    var bar = document.querySelector('.topbar .inner');
    if (!bar || bar.querySelector('#asBtn')) return;
    var b = document.createElement('button');
    b.id = 'asBtn';
    b.type = 'button';
    b.className = 'ar-cta';
    b.innerHTML = '<span class="ico">✨</span> أسماء الله الحسنى';
    b.title = 'الأربعون النووية: شرح صوتي وكتابي واختبار';
    b.addEventListener('click', open);
    var salam = bar.querySelector('#salamBtn');
    if (salam && salam.nextSibling) bar.insertBefore(b, salam.nextSibling);
    else {
      var brand = bar.querySelector('.brand');
      if (brand && brand.nextSibling) bar.insertBefore(b, brand.nextSibling);
      else bar.insertBefore(b, bar.firstChild);
    }
  }

  function injectStudentBtn() {
    var head = document.querySelector('.student .stu-head');
    if (!head || document.querySelector('#asStuBtn')) return;
    var b = document.createElement('button');
    b.id = 'asStuBtn';
    b.type = 'button';
    b.className = 'ar-stu-cta';
    b.innerHTML = '<span class="ico">✨</span><span>أسماء الله الحسنى<small>اعرف ربك بأسمائه الحسنى</small></span>';
    b.addEventListener('click', open);
    var salam = document.querySelector('#salamStuBtn');
    if (salam && salam.parentNode) salam.parentNode.insertBefore(b, salam.nextSibling);
    else head.parentNode.insertBefore(b, head.nextSibling);
  }

  function patchRenders() {
    if (window.renderTeacher && !window.renderTeacher.__arb) {
      var rt = window.renderTeacher;
      window.renderTeacher = function (root) { rt(root); injectTeacherBtn(); };
      window.renderTeacher.__arb = 1;
    }
    if (window.renderStudent && !window.renderStudent.__arb) {
      var rs = window.renderStudent;
      window.renderStudent = function (root, code) { rs(root, code); injectStudentBtn(); };
      window.renderStudent.__arb = 1;
    }
  }

  patchRenders();
  document.addEventListener('DOMContentLoaded', patchRenders);
  /* لو الصفحة اتعملت قبل ما الملف يتحمّل */
  setTimeout(function () { injectTeacherBtn(); injectStudentBtn(); }, 400);

  window.Asmaa = {
    open: open,
    list: openList,
    go: function (n) { ensureOverlay(); el('asOv').classList.add('on'); openName(+n); },
    close: close,
    state: function () { return { cur: CUR ? CUR.n : null, q: QSTATE, audio: AUD_IT ? AUD_IT.n : null }; }
  };
})();
