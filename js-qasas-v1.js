/* js-qasas-v1.js — قسم «قصص الأنبياء»: كارت لكل نبي + القصة بلغة طفل + السورة وأرقام الآيات على الشاشة + ٣ أسئلة
   المحتوى كله من js-qasas-data.js (قرآن كريم بس، مفيش إسرائيليات ولا روايات ضعيفة).
   الصوت: ملفات qasas-NN.mp3 بصوت راجل، بتتحمّل عند الطلب، ولو الملف لسه مش موجود الشرح المكتوب شغال عادي. */
(function () {
  'use strict';

  var BASE = (function () {
    try {
      var s = document.currentScript || document.querySelector('script[src*="js-qasas-v1.js"]');
      if (s && s.src) return s.src.slice(0, s.src.lastIndexOf('/') + 1);
    } catch (e) {}
    return '';
  })();
  var DATA = window.QASAS;
  if (!DATA) return;

  var D = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  function el(id) { return document.getElementById(id); }
  function byN(n) { for (var i = 0; i < DATA.items.length; i++) if (DATA.items[i].n === n) return DATA.items[i]; return null; }
  function hasAudio(it) { return !!(it && it.audio); }

  var AUD = null, AUD_IT = null, AUD_TIMER = null;
  var QSTATE = {};
  var CUR = null;

  function stopAudio() {
    if (AUD_TIMER) { clearInterval(AUD_TIMER); AUD_TIMER = null; }
    if (AUD) { try { AUD.pause(); } catch (e) {} }
    AUD = null; AUD_IT = null;
  }

  function ensureOverlay() {
    if (el('qsOv')) return;
    var ov = document.createElement('div');
    ov.className = 'ar-ovl';
    ov.id = 'qsOv';
    ov.innerHTML =
      '<div class="ar-sheet">' +
        '<div class="ar-head">' +
          '<button class="ar-back" id="qsBack" type="button" hidden aria-label="رجوع">→</button>' +
          '<div class="ar-h1"><b>قصص الأنبياء</b><small id="qsSub">قصة لكل نبي + السورة وأرقام الآيات + ٣ أسئلة</small></div>' +
          '<button class="ar-x" id="qsX" type="button" aria-label="إغلاق">✕</button>' +
        '</div>' +
        '<div class="ar-body" id="qsBody"></div>' +
      '</div>';
    document.body.appendChild(ov);
    el('qsX').addEventListener('click', close);
    el('qsBack').addEventListener('click', function () { openList(); });
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  }

  function close() {
    stopAudio();
    var ov = el('qsOv');
    if (ov) ov.classList.remove('on');
  }

  function open() {
    ensureOverlay();
    openList();
    el('qsOv').classList.add('on');
  }

  function openList() {
    stopAudio();
    CUR = null;
    el('qsBack').hidden = true;
    el('qsSub').textContent = D(DATA.items.length) + ' قصة جاهزة';
    var out = ['<div class="ar-grid">'];
    for (var i = 0; i < DATA.items.length; i++) {
      var it = DATA.items[i];
      out.push('<button class="ar-card" type="button" data-go="' + it.n + '">' +
        '<span class="n">القصة ' + D(it.n) + '</span>' +
        '<span class="t">' + it.title + '</span>' +
        '<span class="m">' + D(it.quiz ? it.quiz.length : 0) + ' أسئلة · ' + it.ayat + '</span>' +
        '</button>');
    }
    out.push('</div>');
    out.push('<div class="ar-note">' + DATA.source + '</div>');
    el('qsBody').innerHTML = out.join('');
    var btns = el('qsBody').querySelectorAll('[data-go]');
    for (var k = 0; k < btns.length; k++) {
      btns[k].addEventListener('click', function () { openStory(+this.getAttribute('data-go')); });
    }
    el('qsBody').scrollTop = 0;
  }

  function openStory(n) {
    var it = byN(n);
    if (!it) return;
    stopAudio();
    CUR = it;
    QSTATE = {};
    el('qsBack').hidden = false;
    el('qsSub').textContent = 'القصة ' + D(it.n) + ' من ' + D(DATA.total);

    var h = [];
    h.push('<div class="ar-h">');
    h.push('<div class="ar-badge">القصة ' + D(it.n) + '</div>');
    h.push('<h3>' + it.title + '</h3>');
    h.push('<div class="ar-matn">' + it.ayat + '</div>');
    h.push('<div class="ar-src">' + DATA.source + '</div>');

    if (hasAudio(it)) {
      h.push('<div class="ar-audio" id="qsAudio">' +
        '<button class="ar-play" id="qsPlay" type="button" aria-label="تشغيل القصة الصوتية">▶</button>' +
        '<div class="meta"><div class="lbl">القصة الصوتية</div>' +
        '<div class="bar"><i id="qsBar"></i></div>' +
        '<div class="tm" id="qsTime">اضغط للتشغيل</div></div></div>');
    }

    h.push('<div class="ar-sec"><h4>القصة</h4>');
    h.push('<p>' + it.story + '</p>');
    h.push('</div>');
    h.push('<div class="ar-ref">' + it.ayat + ' — ' + DATA.source + '</div>');

    h.push('<div class="ar-sec" id="qsQuizBox"><h4>اختبار سريع — ' + D(it.quiz.length) + ' أسئلة</h4>');
    for (var q = 0; q < it.quiz.length; q++) {
      var qq = it.quiz[q];
      h.push('<div class="ar-q" data-q="' + q + '">');
      h.push('<div class="qh"><span class="qn">' + D(q + 1) + '</span><span>' + qq.q + '</span></div>');
      for (var o = 0; o < qq.opts.length; o++) {
        h.push('<button class="ar-opt" type="button" data-q="' + q + '" data-o="' + o + '">' + qq.opts[o] + '</button>');
      }
      h.push('<div class="ar-why" id="qsWhy' + q + '" hidden></div>');
      h.push('</div>');
    }
    h.push('<div class="ar-score" id="qsScore">لسه ما جاوبتش — دوس على الإجابة الصح</div>');
    h.push('<button class="ar-again" id="qsAgain" type="button">أعد الاختبار</button>');
    h.push('</div>');
    h.push('</div>');

    el('qsBody').innerHTML = h.join('');
    el('qsBody').scrollTop = 0;

    var opts = el('qsBody').querySelectorAll('.ar-opt');
    for (var b = 0; b < opts.length; b++) opts[b].addEventListener('click', onAnswer);
    el('qsAgain').addEventListener('click', function () { openStory(it.n); });
    if (hasAudio(it)) setupAudio(it);
  }

  function onAnswer(e) {
    var btn = e.currentTarget;
    var qi = +btn.getAttribute('data-q'), oi = +btn.getAttribute('data-o');
    if (QSTATE[qi]) return;
    var it = CUR, qq = it.quiz[qi];
    var ok = (oi === qq.a);
    QSTATE[qi] = { picked: oi, ok: ok };

    var box = el('qsBody').querySelector('.ar-q[data-q="' + qi + '"]');
    var all = box.querySelectorAll('.ar-opt');
    for (var i = 0; i < all.length; i++) {
      all[i].disabled = true;
      if (+all[i].getAttribute('data-o') === qq.a) all[i].classList.add('ok');
    }
    if (!ok) btn.classList.add('no');

    var why = el('qsWhy' + qi);
    why.hidden = false;
    why.innerHTML = (ok ? '✅ صح. ' : '❌ الإجابة الصح: ' + qq.opts[qq.a] + '. ') + qq.why;
    try { if (ok) { if (window.sfxCorrect) window.sfxCorrect(); else if (window.sfxPlay) window.sfxPlay('pop'); }
          else { if (window.sfxWrong) window.sfxWrong(); else if (window.sfxPlay) window.sfxPlay('wrong'); } } catch (er) {}
    try { if (window.quizFx) window.quizFx(ok); } catch (er) {}

    var done = 0, right = 0;
    for (var k in QSTATE) { if (QSTATE.hasOwnProperty(k)) { done++; if (QSTATE[k].ok) right++; } }
    var sc = el('qsScore');
    if (done === it.quiz.length) {
      sc.innerHTML = 'نتيجتك: ' + D(right) + ' من ' + D(it.quiz.length) +
        (right === it.quiz.length ? ' — ما شاء الله، كله صح 🎉' : ' — راجع القصة وأعد الاختبار');
    } else {
      sc.innerHTML = 'جاوبت ' + D(done) + ' من ' + D(it.quiz.length) + ' — كمّل';
    }
  }

  function setupAudio(it) {
    var playBtn = el('qsPlay');
    if (!playBtn) return;
    playBtn.addEventListener('click', function () {
      if (AUD && AUD_IT === it) {
        if (AUD.paused) { AUD.play().catch(function () {}); }
        else { AUD.pause(); }
        return;
      }
      stopAudio();
      var a = new Audio(BASE + it.audio);
      a.preload = 'auto';
      AUD = a; AUD_IT = it;
      a.addEventListener('loadedmetadata', function () { tick(); });
      a.addEventListener('timeupdate', tick);
      a.addEventListener('ended', function () {
        if (AUD_TIMER) { clearInterval(AUD_TIMER); AUD_TIMER = null; }
        playBtn.textContent = '▶';
        el('qsBar').style.width = '100%';
        el('qsTime').textContent = 'خلصت القصة — تقدر تسمعها تاني';
      });
      a.addEventListener('error', function () {
        el('qsAudio').classList.add('busy');
        el('qsTime').textContent = 'الصوت لسه بيتجهّز — القصة المكتوبة موجودة تحت';
        playBtn.disabled = true;
      });
      function tick() {
        if (!AUD || AUD !== a) return;
        var d = a.duration || 0, t = a.currentTime || 0;
        if (d && isFinite(d)) {
          el('qsBar').style.width = Math.min(100, (t / d) * 100) + '%';
          el('qsTime').textContent = mmss(t) + ' / ' + mmss(d);
        }
        playBtn.textContent = a.paused ? '▶' : '❚❚';
      }
      AUD_TIMER = setInterval(tick, 500);
      var p = a.play();
      if (p && p.catch) p.catch(function () { el('qsTime').textContent = 'دوس على ▶ للتشغيل'; });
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
    if (!bar || bar.querySelector('#qsBtn')) return;
    var b = document.createElement('button');
    b.id = 'qsBtn';
    b.type = 'button';
    b.className = 'ar-cta';
    b.innerHTML = '<span class="ico">🌿</span> قصص الأنبياء';
    b.title = 'قصص الأنبياء: قصة لكل نبي + السورة وأرقام الآيات + أسئلة';
    b.addEventListener('click', open);
    var as = bar.querySelector('#asBtn');
    if (as && as.nextSibling) bar.insertBefore(b, as.nextSibling);
    else {
      var salam = bar.querySelector('#salamBtn');
      if (salam && salam.nextSibling) bar.insertBefore(b, salam.nextSibling);
      else bar.insertBefore(b, bar.firstChild);
    }
  }

  function injectStudentBtn() {
    var head = document.querySelector('.student .stu-head');
    if (!head || document.querySelector('#qsStuBtn')) return;
    var b = document.createElement('button');
    b.id = 'qsStuBtn';
    b.type = 'button';
    b.className = 'ar-stu-cta';
    b.innerHTML = '<span class="ico">🌿</span><span>قصص الأنبياء<small>قصة لكل نبي من القرآن</small></span>';
    b.addEventListener('click', open);
    var as = document.querySelector('#asStuBtn');
    if (as && as.parentNode) as.parentNode.insertBefore(b, as.nextSibling);
    else head.parentNode.insertBefore(b, head.nextSibling);
  }

  function patchRenders() {
    if (window.renderTeacher && !window.renderTeacher.__qs) {
      var rt = window.renderTeacher;
      window.renderTeacher = function (root) { rt(root); injectTeacherBtn(); };
      window.renderTeacher.__qs = 1;
    }
    if (window.renderStudent && !window.renderStudent.__qs) {
      var rs = window.renderStudent;
      window.renderStudent = function (root, code) { rs(root, code); injectStudentBtn(); };
      window.renderStudent.__qs = 1;
    }
  }

  patchRenders();
  document.addEventListener('DOMContentLoaded', patchRenders);
  setTimeout(function () { injectTeacherBtn(); injectStudentBtn(); }, 500);

  window.Qasas = {
    open: open,
    list: openList,
    go: function (n) { ensureOverlay(); el('qsOv').classList.add('on'); openStory(+n); },
    close: close,
    state: function () { return { cur: CUR ? CUR.n : null, q: QSTATE, audio: AUD_IT ? AUD_IT.n : null }; }
  };
})();
