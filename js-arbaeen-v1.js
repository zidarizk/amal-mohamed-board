/* js-arbaeen-v1.js — قسم «الأربعين النووية»: قائمة الأحاديث + الشرح الكتابي والصوتي + اختبار بعد كل حديث
   المحتوى كله من js-arbaeen-data.js (نص الحديث من الأربعين النووية، والشرح من شرح ابن دقيق العيد).
   الصوت: ملفات mp3 بصوت راجل، بتتحمّل عند الطلب. */
(function () {
  'use strict';

  var ARB_BASE = (function () {
    try {
      var s = document.currentScript || document.querySelector('script[src*="js-arbaeen-v1.js"]');
      if (s && s.src) return s.src.slice(0, s.src.lastIndexOf('/') + 1);
    } catch (e) {}
    return '';
  })();
  var DATA = window.ARBAEEN;
  if (!DATA) return;

  var D = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  function el(id) { return document.getElementById(id); }
  function byN(n) { for (var i = 0; i < DATA.items.length; i++) if (DATA.items[i].n === n) return DATA.items[i]; return null; }
  function hasAudio(it) { return !!(it && it.audio); }

  /* ===== حالة التشغيل ===== */
  var AUD = null, AUD_IT = null, AUD_TIMER = null;
  var QSTATE = {};   /* { qIndex: {picked, ok} } */
  var CUR = null;    /* الحديث المفتوح */

  function stopAudio() {
    if (AUD_TIMER) { clearInterval(AUD_TIMER); AUD_TIMER = null; }
    if (AUD) { try { AUD.pause(); } catch (e) {} }
    AUD = null; AUD_IT = null;
  }

  /* ===== بناء الغلاف ===== */
  function ensureOverlay() {
    if (el('arOv')) return;
    var ov = document.createElement('div');
    ov.className = 'ar-ovl';
    ov.id = 'arOv';
    ov.innerHTML =
      '<div class="ar-sheet">' +
        '<div class="ar-head">' +
          '<button class="ar-back" id="arBack" type="button" hidden aria-label="رجوع">→</button>' +
          '<div class="ar-h1"><b>الأربعون النووية</b><small id="arSub">شرح صوتي وكتابي + اختبار بعد كل حديث</small></div>' +
          '<button class="ar-x" id="arX" type="button" aria-label="إغلاق">✕</button>' +
        '</div>' +
        '<div class="ar-body" id="arBody"></div>' +
      '</div>';
    document.body.appendChild(ov);
    el('arX').addEventListener('click', close);
    el('arBack').addEventListener('click', function () { openList(); });
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  }

  function close() {
    stopAudio();
    var ov = el('arOv');
    if (ov) ov.classList.remove('on');
  }

  function open() {
    ensureOverlay();
    openList();
    el('arOv').classList.add('on');
  }

  /* ===== القائمة ===== */
  function openList() {
    stopAudio();
    CUR = null;
    el('arBack').hidden = true;
    el('arSub').textContent = D(DATA.items.length) + ' من ' + D(DATA.total) + ' حديث جاهز';
    var out = ['<div class="ar-grid">'];
    for (var i = 1; i <= DATA.total; i++) {
      var it = byN(i);
      if (it) {
        out.push('<button class="ar-card" type="button" data-go="' + i + '">' +
          '<span class="n">الحديث ' + D(i) + '</span>' +
          '<span class="t">' + it.title + '</span>' +
          '<span class="m">' + D(it.quiz ? it.quiz.length : 0) + ' أسئلة · ' + (hasAudio(it) ? 'شرح صوتي' : 'شرح كتابي') + '</span>' +
          '</button>');
      } else {
        out.push('<div class="ar-card soon"><span class="n">الحديث ' + D(i) + '</span>' +
          '<span class="t">قريبًا</span><span class="m">لسه بيتجهّز</span></div>');
      }
    }
    out.push('</div>');
    out.push('<div class="ar-note">الشرح من ' + DATA.sharhSource + '</div>');
    el('arBody').innerHTML = out.join('');
    var btns = el('arBody').querySelectorAll('[data-go]');
    for (var k = 0; k < btns.length; k++) {
      btns[k].addEventListener('click', function () { openHadith(+this.getAttribute('data-go')); });
    }
    el('arBody').scrollTop = 0;
  }

  /* ===== صفحة الحديث ===== */
  function openHadith(n) {
    var it = byN(n);
    if (!it) return;
    stopAudio();
    CUR = it;
    QSTATE = {};
    el('arBack').hidden = false;
    el('arSub').textContent = 'الحديث ' + D(it.n) + ' من ' + D(DATA.total);

    var h = [];
    h.push('<div class="ar-h">');
    h.push('<div class="ar-badge">الحديث ' + D(it.n) + '</div>');
    h.push('<h3>' + it.title + '</h3>');
    h.push('<div class="ar-matn">' + it.matn + '</div>');
    h.push('<div class="ar-src">' + it.takhrij + ' — ' + DATA.matnSource + '</div>');

    /* الشرح الصوتي */
    if (hasAudio(it)) {
      h.push('<div class="ar-audio" id="arAudio">' +
        '<button class="ar-play" id="arPlay" type="button" aria-label="تشغيل الشرح الصوتي">▶</button>' +
        '<div class="meta"><div class="lbl">الشرح الصوتي</div>' +
        '<div class="bar"><i id="arBar"></i></div>' +
        '<div class="tm" id="arTime">اضغط للتشغيل</div></div></div>');
    }

    /* الشرح الكتابي */
    h.push('<div class="ar-sec"><h4>الشرح الكتابي</h4>');
    for (var i = 0; i < it.sharh.length; i++) h.push('<p>' + it.sharh[i] + '</p>');
    h.push('</div>');
    h.push('<div class="ar-ref">الشرح: ' + DATA.sharhSource + '</div>');

    /* الاختبار */
    h.push('<div class="ar-sec" id="arQuizBox"><h4>اختبار سريع — ' + D(it.quiz.length) + ' أسئلة</h4>');
    for (var q = 0; q < it.quiz.length; q++) {
      var qq = it.quiz[q];
      h.push('<div class="ar-q" data-q="' + q + '">');
      h.push('<div class="qh"><span class="qn">' + D(q + 1) + '</span><span>' + qq.q + '</span></div>');
      for (var o = 0; o < qq.opts.length; o++) {
        h.push('<button class="ar-opt" type="button" data-q="' + q + '" data-o="' + o + '">' + qq.opts[o] + '</button>');
      }
      h.push('<div class="ar-why" id="arWhy' + q + '" hidden></div>');
      h.push('</div>');
    }
    h.push('<div class="ar-score" id="arScore">لسه ما جاوبتش — دوس على الإجابة الصح</div>');
    h.push('<button class="ar-again" id="arAgain" type="button">أعد الاختبار</button>');
    h.push('</div>');
    h.push('</div>');

    el('arBody').innerHTML = h.join('');
    el('arBody').scrollTop = 0;

    var opts = el('arBody').querySelectorAll('.ar-opt');
    for (var b = 0; b < opts.length; b++) opts[b].addEventListener('click', onAnswer);
    el('arAgain').addEventListener('click', function () { openHadith(it.n); });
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

    var box = el('arBody').querySelector('.ar-q[data-q="' + qi + '"]');
    var all = box.querySelectorAll('.ar-opt');
    for (var i = 0; i < all.length; i++) {
      all[i].disabled = true;
      if (+all[i].getAttribute('data-o') === qq.a) all[i].classList.add('ok');
    }
    if (!ok) btn.classList.add('no');

    var why = el('arWhy' + qi);
    why.hidden = false;
    why.innerHTML = (ok ? '✅ صح. ' : '❌ الإجابة الصح: ' + qq.opts[qq.a] + '. ') + qq.why;
    try { if (ok) { if (window.sfxCorrect) window.sfxCorrect(); else if (window.sfxPlay) window.sfxPlay('pop'); }
          else { if (window.sfxWrong) window.sfxWrong(); else if (window.sfxPlay) window.sfxPlay('wrong'); } } catch (er) {}
    try { if (window.quizFx) window.quizFx(ok); } catch (er) {}

    var done = 0, right = 0;
    for (var k in QSTATE) { if (QSTATE.hasOwnProperty(k)) { done++; if (QSTATE[k].ok) right++; } }
    var sc = el('arScore');
    if (done === it.quiz.length) {
      sc.innerHTML = 'نتيجتك: ' + D(right) + ' من ' + D(it.quiz.length) +
        (right === it.quiz.length ? ' — ما شاء الله، كله صح 🎉' : ' — راجع الشرح وأعد الاختبار');
    } else {
      sc.innerHTML = 'جاوبت ' + D(done) + ' من ' + D(it.quiz.length) + ' — كمّل';
    }
  }

  /* ===== الصوت ===== */
  function setupAudio(it) {
    var playBtn = el('arPlay');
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
        el('arBar').style.width = '100%';
        el('arTime').textContent = 'خلص الشرح — تقدر تسمعه تاني';
      });
      a.addEventListener('error', function () {
        el('arAudio').classList.add('busy');
        el('arTime').textContent = 'الصوت لسه بيتجهّز — الشرح المكتوب موجود تحت';
        playBtn.disabled = true;
      });
      function tick() {
        if (!AUD || AUD !== a) return;
        var d = a.duration || 0, t = a.currentTime || 0;
        if (d && isFinite(d)) {
          el('arBar').style.width = Math.min(100, (t / d) * 100) + '%';
          el('arTime').textContent = mmss(t) + ' / ' + mmss(d);
        }
        playBtn.textContent = a.paused ? '▶' : '❚❚';
      }
      AUD_TIMER = setInterval(tick, 500);
      var p = a.play();
      if (p && p.catch) p.catch(function () { el('arTime').textContent = 'دوس على ▶ للتشغيل'; });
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
    if (!bar || bar.querySelector('#arBtn')) return;
    var b = document.createElement('button');
    b.id = 'arBtn';
    b.type = 'button';
    b.className = 'ar-cta';
    b.innerHTML = '<span class="ico">🕌</span> الأربعون النووية';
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
    if (!head || document.querySelector('#arStuBtn')) return;
    var b = document.createElement('button');
    b.id = 'arStuBtn';
    b.type = 'button';
    b.className = 'ar-stu-cta';
    b.innerHTML = '<span class="ico">🕌</span><span>الأربعون النووية<small>شرح واختبار بعد كل حديث</small></span>';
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

  window.Arbaeen = {
    open: open,
    list: openList,
    go: function (n) { ensureOverlay(); el('arOv').classList.add('on'); openHadith(+n); },
    close: close,
    state: function () { return { cur: CUR ? CUR.n : null, q: QSTATE, audio: AUD_IT ? AUD_IT.n : null }; }
  };
})();
