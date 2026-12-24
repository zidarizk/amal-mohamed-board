/* js-seerah-v1.js — قسم «السيرة والصحابة»: كارت لكل قصة + القصة وقفات + سؤال بعد كل وقفة + المصدر كامل على كل قصة
   المحتوى من js-seerah-data.js. الراوي: بلال (صورة من Flow).
   الصوت: seerah-audio/NN.mp3 — لو الملف لسه مش موجود، الشرح المكتوب شغال عادي. */
(function () {
  'use strict';

  var DATA = window.SEERAH;
  if (!DATA) return;

  var BASE = (function () {
    try {
      var s = document.currentScript || document.querySelector('script[src*="js-seerah-v1.js"]');
      if (s && s.src) return s.src.slice(0, s.src.lastIndexOf('/') + 1);
    } catch (e) {}
    return '';
  })();
  var PORTRAIT = BASE + 'preview/bilal-cartoon.png';
  var NARR_VIDEO = BASE + 'preview/bilal-cartoon-speaking.mp4';
  var D = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  function el(id) { return document.getElementById(id); }
  function byN(n) { for (var i = 0; i < DATA.items.length; i++) if (DATA.items[i].n === n) return DATA.items[i]; return null; }

  var CUR = null, STEP = 0, TAB = 'seerah';
  var AUD = null, AUD_TIMER = null;

  var CSS = ''
    + '#srOv{position:fixed;inset:0;z-index:460;display:none;flex-direction:column;background:#faf4e8}'
    + '#srOv.on{display:flex}'
    + '.sr-bar{background:linear-gradient(135deg,#5a1626,#74202f);color:#fff;border-bottom:3px solid #c9a227;'
    + 'padding:9px 12px;display:flex;align-items:center;gap:10px;flex:none}'
    + '.sr-bar b{flex:1;font-size:17px;font-family:"Noto Naskh Arabic","Baloo Bhaijaan 2",sans-serif;line-height:1.3}'
    + '.sr-x{flex:none;width:40px;height:40px;border-radius:12px;border:1px solid rgba(240,220,160,.45);'
    + 'background:rgba(255,255,255,.14);color:#f0dca0;font-size:19px;font-weight:800;font-family:inherit;cursor:pointer}'
    + '.sr-body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px;max-width:640px;margin:0 auto;width:100%}'
    + '.sr-tabs{display:flex;gap:8px;margin-bottom:12px}'
    + '.sr-tab{flex:1;border:2px solid #e2d3b4;background:#fff;border-radius:14px;padding:10px;font-family:inherit;'
    + 'font-weight:800;font-size:14px;color:#5a1626;cursor:pointer}'
    + '.sr-tab.on{background:linear-gradient(180deg,#e3c766,#c9a227);color:#4a1220;border-color:#c9a227}'
    + '.sr-card{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #eadfc8;border-radius:18px;'
    + 'padding:11px;margin-bottom:10px;cursor:pointer;box-shadow:0 10px 22px -16px rgba(90,22,38,.6)}'
    + '.sr-card .num{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;'
    + 'background:linear-gradient(160deg,#74202f,#45101c);color:#f0dca0;font-weight:800;font-size:15px}'
    + '.sr-card .t{flex:1;min-width:0}'
    + '.sr-card .t b{display:block;font-family:"Noto Naskh Arabic","Baloo Bhaijaan 2",sans-serif;font-size:15.5px;color:#2a1a16;line-height:1.4}'
    + '.sr-card .t span{font-size:11.5px;color:#7a6257}'
    + '.sr-card .go{flex:none;border:0;border-radius:12px;padding:9px 13px;font-family:inherit;font-weight:800;font-size:13px;'
    + 'color:#4a1220;background:linear-gradient(180deg,#e3c766,#c9a227)}'
    + '.sr-narr{display:flex;align-items:flex-end;gap:9px;margin-bottom:10px}'
    + '.sr-narr img,.sr-narr video{width:58px;height:58px;cursor:pointer;border-radius:50%;object-fit:cover;object-position:50% 20%;'
    + 'border:2px solid #e3c766;flex:none;background:#f2e7d2}'
    + '.sr-bub{flex:1;background:#fff;border:1px solid #eadfc8;border-radius:16px;padding:9px 12px;font-size:13px;'
    + 'font-weight:800;color:#5a1626}'
    + '.sr-beat{font-family:"Noto Naskh Arabic","Baloo Bhaijaan 2",serif;background:#fff;border:1px solid #eadfc8;'
    + 'border-radius:18px;padding:13px 15px;margin-bottom:10px;font-size:17px;line-height:2}'
    + '.saw{font-family:"Noto Naskh Arabic",Amiri,serif;font-weight:400;font-size:1.12em;line-height:1}'
    + '.sr-q{background:#fff;border:2px solid #e3c766;border-radius:18px;padding:13px;margin-bottom:10px}'
    + '.sr-q .qh{font-family:"Noto Naskh Arabic","Baloo Bhaijaan 2",sans-serif;font-size:16px;font-weight:800;color:#5a1626;'
    + 'margin-bottom:10px;display:flex;gap:8px;align-items:flex-start}'
    + '.sr-q .qh i{font-style:normal;flex:none;width:28px;height:28px;border-radius:50%;background:#fff3d4;border:1px solid #e3c766;display:grid;place-items:center;font-weight:800;color:#5a1626;font-size:15px}'
    + '.sr-opt{display:block;width:100%;text-align:right;background:#fffcf4;border:2px solid #eadfc8;border-radius:13px;'
    + 'padding:12px 13px;margin-bottom:8px;font-family:inherit;font-size:15px;font-weight:700;color:#2a1a16;cursor:pointer}'
    + '.sr-opt.ok{border-color:#c9a227;background:#fff3d4;color:#4a1220}'
    + '.sr-opt.no{border-color:#e9b4ae;background:#fdeceb;color:#8e1b15}'
    + '.sr-fb{font-size:13px;font-weight:800;min-height:20px;color:#0f7a55}'
    + '.sr-fb.no{color:#8e1b15}'
    + '.sr-src{margin-top:6px;padding:10px 12px;border:1px dashed #d9be7e;border-radius:14px;background:#fff8e8;'
    + 'font-size:11px;line-height:1.9;color:#7a6257}'
    + '.sr-src b{color:#5a1626}'
    + '.sr-foot{display:flex;gap:8px;margin:6px 0 26px}'
    + '.sr-btn{border:0;border-radius:14px;padding:13px 16px;font-family:inherit;font-weight:800;font-size:15px;cursor:pointer;flex:1}'
    + '.sr-btn.p{background:linear-gradient(180deg,#74202f,#5a1626);color:#fff}'
    + '.sr-btn.g{background:linear-gradient(180deg,#e3c766,#c9a227);color:#4a1220}'
    + '.sr-chip{display:inline-block;font-size:10.5px;font-weight:800;color:#7a5a12;background:#fff3d4;'
    + 'border:1px solid #e3c766;border-radius:999px;padding:3px 9px;margin-inline-start:6px}'
    + '.sr-conf{position:fixed;inset:0;pointer-events:none;z-index:470;overflow:hidden}'
    + '.sr-conf i{position:absolute;width:9px;height:14px;border-radius:2px;animation:srfall 1.6s linear forwards}'
    + '@keyframes srfall{to{transform:translateY(110vh) rotate(540deg);opacity:.2}}'
    + '@media(max-width:720px){.sr-body{padding:10px}.sr-beat{font-size:16px;line-height:1.95}}';

  function styleOnce() {
    if (el('srStyle')) return;
    var s = document.createElement('style'); s.id = 'srStyle'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  var AC = null;
  function beep(f, d) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine'; o.frequency.value = f; g.gain.value = .06;
      o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + (d || .09));
    } catch (e) {}
  }
  function celebrate() {
    try { if (window.sfxCorrect) window.sfxCorrect(); else { beep(880, .12); setTimeout(function () { beep(1180, .16); }, 130); } } catch (e) { beep(880, .12); }
    try { if (window.Celebrate && window.Celebrate.play) window.Celebrate.play(); } catch (e) {}
    var box = document.createElement('div'); box.className = 'sr-conf';
    var cols = ['#c9a227', '#e3c766', '#5a1626', '#74202f', '#2f6b5a'];
    for (var i = 0; i < 34; i++) {
      var s = document.createElement('i');
      s.style.left = Math.random() * 100 + 'vw';
      s.style.top = '-20px';
      s.style.background = cols[i % cols.length];
      s.style.animationDelay = (Math.random() * .5) + 's';
      box.appendChild(s);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 2400);
  }


  var NARR_DONE = false;
  /* الراوي: كليب بلال 8 ثواني بصوته، بيتشغّل أول ما الكارت يفتح، وبيتكرر بلمسة عليه */
  function playNarr(scope) {
    var v = scope.querySelector('video');
    if (!v) return;
    function go(muted) {
      try {
        v.muted = !!muted;
        v.currentTime = 0;
        var p = v.play();
        if (p && p.catch) p.catch(function () {
          if (!muted) { try { v.muted = true; v.play().catch(function () {}); } catch (e) {} }
        });
      } catch (e) {}
    }
    v.addEventListener('click', function (e) { e.preventDefault(); go(false); });
    go(false);
  }

  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function saw(t) { return esc(t).replace(/\uFDFA/g, '<span class="saw">\uFDFA</span>'); }

  function ensureOverlay() {
    if (el('srOv')) return;
    var ov = document.createElement('div');
    ov.id = 'srOv';
    ov.innerHTML = '<div class="sr-bar"><button class="sr-x" id="srX" type="button" aria-label="إغلاق">✕</button>'
      + '<b id="srTitle">السيرة والصحابة</b></div><div class="sr-body" id="srBody"></div>';
    document.body.appendChild(ov);
    el('srX').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  }

  function stopAudio() {
    if (AUD_TIMER) { clearInterval(AUD_TIMER); AUD_TIMER = null; }
    if (AUD) { try { AUD.pause(); } catch (e) {} }
    AUD = null;
  }
  function close() {
    stopAudio();
    if (el('srOv')) el('srOv').classList.remove('on');
  }

  function openList() {
    ensureOverlay(); styleOnce();
    el('srTitle').textContent = 'السيرة والصحابة';
    renderList();
    el('srOv').classList.add('on');
  }

  function renderList() {
    var body = el('srBody');
    var items = DATA.items.filter(function (it) { return it.kind === TAB; });
    var h = '<div class="sr-tabs">'
      + '<button class="sr-tab' + (TAB === 'seerah' ? ' on' : '') + '" data-tab="seerah" type="button">السيرة النبوية</button>'
      + '<button class="sr-tab' + (TAB === 'sahaba' ? ' on' : '') + '" data-tab="sahaba" type="button">الصحابة</button>'
      + '</div>';
    items.forEach(function (it) {
      var nq = it.beats.reduce(function (a, b) { return a + b.quiz.length; }, 0);
      h += '<div class="sr-card" data-n="' + it.n + '"><div class="num">' + D(it.n) + '</div>'
        + '<div class="t"><b>' + saw(it.title) + '</b>'
        + '<span>' + D(it.beats.length) + ' وقفات · ' + D(nq) + ' أسئلة · المصدر على القصة</span></div>'
        + '<button class="go" type="button">افتح</button></div>';
    });
    h += '<div class="sr-src"><b>ملاحظة:</b> مفيش رسم للنبي ﷺ ولا للصحابة. الراوي بلال، والمشهد رمزي. '
      + 'وكل نص بمصدره ورقم حديثه في آخر القصة.</div>';
    body.innerHTML = h;
    body.scrollTop = 0;
    body.querySelectorAll('.sr-tab').forEach(function (b) {
      b.addEventListener('click', function () { TAB = b.getAttribute('data-tab'); renderList(); });
    });
    body.querySelectorAll('.sr-card').forEach(function (c) {
      c.addEventListener('click', function () { openStory(+c.getAttribute('data-n')); });
    });
  }

  function openStory(n) {
    ensureOverlay(); styleOnce();
    CUR = byN(n); STEP = 0; NARR_DONE = false;
    if (!CUR) return;
    el('srTitle').innerHTML = saw(CUR.title);
    el('srOv').classList.add('on');
    renderStep();
  }

  function renderStep() {
    var body = el('srBody');
    var it = CUR;
    var h = '<div class="sr-narr"><video class="sr-vid" src="' + NARR_VIDEO + '" poster="' + PORTRAIT + '" muted playsinline webkit-playsinline preload="metadata" aria-label="بلال"></video>'
      + '<div class="sr-bub">' + (STEP === 0 ? 'تعالى نعرف الحكاية… أنا بلال هحكيلك.' : 'تمام! كمّل معايا…') + '</div></div>';

    for (var j = 0; j <= STEP; j++) {
      h += '<div class="sr-beat">' + saw(it.beats[j].text) + '</div>';
      if (j === STEP && it.beats[j].quiz.length) {
        it.beats[j].quiz.forEach(function (q, qi) {
          h += '<div class="sr-q" data-q="' + j + '-' + qi + '">'
            + '<div class="qh"><i>؟</i><span>' + saw(q.q) + '</span></div><div class="sr-opts">';
          q.opts.forEach(function (o, oi) {
            h += '<button class="sr-opt" type="button" data-oi="' + oi + '">' + saw(o) + '</button>';
          });
          h += '</div><div class="sr-fb"></div></div>';
        });
      }
    }

    if (STEP >= it.beats.length - 1) {
      h += '<div class="sr-src"><b>المصدر:</b> ' + esc(it.source) + '</div>';
      h += '<div class="sr-foot"><button class="sr-btn g" id="srAgain" type="button">أعد الحكاية من الأول</button>'
        + '<button class="sr-btn p" id="srBack" type="button">رجوع لكل القصص</button></div>';
    } else {
      h += '<div class="sr-foot"><button class="sr-btn g" id="srNext" type="button">كمّل الحكاية</button></div>';
    }

    body.innerHTML = h;

    // الأسئلة
    if (STEP === 0 && !NARR_DONE) { NARR_DONE = true; playNarr(body); }
    body.querySelectorAll('.sr-q').forEach(function (qEl) {
      var parts = qEl.getAttribute('data-q').split('-');
      var bj = +parts[0], qi = +parts[1];
      var q = it.beats[bj].quiz[qi];
      var fb = qEl.querySelector('.sr-fb');
      qEl.querySelectorAll('.sr-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var oi = +btn.getAttribute('data-oi');
          if (oi === q.ans) {
            btn.classList.add('ok');
            fb.className = 'sr-fb';
            fb.textContent = 'صح! برافو عليك';
            qEl.querySelectorAll('.sr-opt').forEach(function (x) { x.disabled = true; });
            celebrate();
          } else {
            btn.classList.add('no');
            fb.className = 'sr-fb no';
            fb.textContent = 'مش دي الإجابة — جرّب تاني بهدوء';
            setTimeout(function () { btn.classList.remove('no'); btn.disabled = true; }, 700);
          }
        });
      });
    });

    var nx = el('srNext');
    if (nx) nx.addEventListener('click', function () { STEP++; renderStep(); body.scrollTop = body.scrollHeight; });
    var ag = el('srAgain');
    if (ag) ag.addEventListener('click', function () { STEP = 0; NARR_DONE = false; renderStep(); body.scrollTop = 0; });
    var bk = el('srBack');
    if (bk) bk.addEventListener('click', function () { stopAudio(); el('srTitle').textContent = 'السيرة والصحابة'; renderList(); });

    body.scrollTop = body.scrollHeight;
  }

  /* ===== الأزرار في الواجهتين ===== */
  function injectTeacherBtn() {
    var bar = document.querySelector('.topbar .inner');
    if (!bar || bar.querySelector('#srBtn')) return;
    var b = document.createElement('button');
    b.id = 'srBtn';
    b.type = 'button';
    b.className = 'ar-cta';
    b.innerHTML = '<span class="ico">📜</span> السيرة والصحابة';
    b.title = 'السيرة النبوية وصحابة رسول الله ﷺ: وقفات + سؤال بعد كل وقفة + المصدر';
    b.addEventListener('click', openList);
    var qs = bar.querySelector('#qsBtn');
    if (qs && qs.nextSibling) bar.insertBefore(b, qs.nextSibling);
    else bar.insertBefore(b, bar.firstChild);
  }

  function injectStudentBtn() {
    var head = document.querySelector('.student .stu-head');
    if (!head || document.querySelector('#srStuBtn')) return;
    var b = document.createElement('button');
    b.id = 'srStuBtn';
    b.type = 'button';
    b.className = 'ar-stu-cta';
    b.innerHTML = '<span class="ico">📜</span><span>السيرة والصحابة<small>حكايات بلال + أسئلة</small></span>';
    b.addEventListener('click', openList);
    var qs = document.querySelector('#qsStuBtn');
    if (qs && qs.parentNode) qs.parentNode.insertBefore(b, qs.nextSibling);
    else head.parentNode.insertBefore(b, head.nextSibling);
  }

  function patchRenders() {
    if (window.renderTeacher && !window.renderTeacher.__sr) {
      var rt = window.renderTeacher;
      window.renderTeacher = function (root) { rt(root); injectTeacherBtn(); };
      window.renderTeacher.__sr = 1;
    }
    if (window.renderStudent && !window.renderStudent.__sr) {
      var rs = window.renderStudent;
      window.renderStudent = function (root, code) { rs(root, code); injectStudentBtn(); };
      window.renderStudent.__sr = 1;
    }
  }

  patchRenders();
  document.addEventListener('DOMContentLoaded', patchRenders);
  setTimeout(function () { injectTeacherBtn(); injectStudentBtn(); }, 600);

  window.Seerah = {
    open: openList,
    list: openList,
    go: function (n) { ensureOverlay(); styleOnce(); openStory(+n); },
    close: close,
    state: function () { return { cur: CUR ? CUR.n : null, step: STEP, tab: TAB }; }
  };
})();
