/* js-arbaeen-v2.js — قسم «الأربعين النووية» بنفس شكل قسم السيرة:
   كارت لكل حديث + الحديث وقفات (النص ثم الشرح) + سؤال بعد كل وقفة + المصدر ورقم الحديث على الكارت.
   المحتوى كله من js-arbaeen-data.js (window.ARBAEEN) — مفيش نص جديد.
   الراوي: بلال (نفس صورة قسم السيرة). الصوت: audio/arbaeen-NN.mp3 لو موجود. */
(function () {
  'use strict';

  var DATA = window.ARBAEEN;
  if (!DATA || !DATA.items) return;

  var BASE = (function () {
    try {
      var s = document.currentScript || document.querySelector('script[src*="js-arbaeen-v2.js"]');
      if (s && s.src) return s.src.slice(0, s.src.lastIndexOf('/') + 1);
    } catch (e) {}
    return '';
  })();
  var PORTRAIT = BASE + 'preview/bilal-cartoon.png';
  var NARR_VIDEO = BASE + 'preview/bilal-cartoon-speaking.mp4';
  var D = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  function el(id) { return document.getElementById(id); }
  function byN(n) { for (var i = 0; i < DATA.items.length; i++) if (DATA.items[i].n === n) return DATA.items[i]; return null; }

  var CUR = null, STEP = 0;
  var AUD = null;

  /* ===== وقفات الحديث: النص، بعدها الشرح، وسؤال بعد كل وقفة ===== */
  function beatsOf(it) {
    var qs = (it.quiz || []).map(function (q) {
      return { q: q.q, opts: q.opts, ans: (typeof q.a === 'number' ? q.a : q.ans) };
    });
    var sharh = it.sharh;
    if (typeof sharh === 'string') sharh = [sharh];
    if (!sharh || !sharh.length) sharh = [];
    var out = [];
    out.push({ text: it.matn, quiz: qs.length ? [qs[0]] : [] });
    if (!sharh.length) {
      if (qs.length > 1) out[0].quiz = qs;
      return out;
    }
    sharh.forEach(function (p, i) {
      var q = [];
      if (i === 0 && qs[1]) q.push(qs[1]);
      if (i === sharh.length - 1 && qs[2]) q.push(qs[2]);
      out.push({ text: p, quiz: q });
    });
    return out;
  }

  var CSS = ''
    + '#ab2Ov{position:fixed;inset:0;z-index:460;display:none;flex-direction:column;background:#faf4e8}'
    + '#ab2Ov.on{display:flex}'
    + '.ab2-bar{background:linear-gradient(135deg,#5a1626,#74202f);color:#fff;border-bottom:3px solid #c9a227;'
    + 'padding:9px 12px;display:flex;align-items:center;gap:10px;flex:none}'
    + '.ab2-bar b{flex:1;font-size:17px;font-family:"Noto Naskh Arabic","Baloo Bhaijaan 2",sans-serif;line-height:1.3}'
    + '.ab2-x{flex:none;width:40px;height:40px;border-radius:12px;border:1px solid rgba(240,220,160,.45);'
    + 'background:rgba(255,255,255,.14);color:#f0dca0;font-size:19px;font-weight:800;font-family:inherit;cursor:pointer}'
    + '.ab2-body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px;max-width:640px;margin:0 auto;width:100%}'
    + '.ab2-card{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #eadfc8;border-radius:18px;'
    + 'padding:11px;margin-bottom:10px;cursor:pointer;box-shadow:0 10px 22px -16px rgba(90,22,38,.6)}'
    + '.ab2-card .num{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;'
    + 'background:linear-gradient(160deg,#74202f,#45101c);color:#f0dca0;font-weight:800;font-size:15px}'
    + '.ab2-card .t{flex:1;min-width:0}'
    + '.ab2-card .t b{display:block;font-family:"Noto Naskh Arabic","Baloo Bhaijaan 2",sans-serif;font-size:15.5px;color:#2a1a16;line-height:1.4}'
    + '.ab2-card .t span{font-size:11.5px;color:#7a6257}'
    + '.ab2-card .go{flex:none;border:0;border-radius:12px;padding:9px 13px;font-family:inherit;font-weight:800;font-size:13px;'
    + 'color:#4a1220;background:linear-gradient(180deg,#e3c766,#c9a227)}'
    + '.ab2-narr{display:flex;align-items:flex-end;gap:9px;margin-bottom:10px}'
    + '.ab2-narr img,.ab2-narr video{width:58px;height:58px;cursor:pointer;border-radius:50%;object-fit:cover;object-position:50% 20%;'
    + 'border:2px solid #e3c766;flex:none;background:#f2e7d2}'
    + '.ab2-bub{flex:1;background:#fff;border:1px solid #eadfc8;border-radius:16px;padding:9px 12px;font-size:13px;'
    + 'font-weight:800;color:#5a1626}'
    + '.ab2-play{flex:none;border:2px solid #c9a227;background:#fff3d4;color:#4a1220;border-radius:12px;padding:8px 10px;'
    + 'font-family:inherit;font-weight:800;font-size:12px;cursor:pointer}'
    + '.ab2-beat{font-family:"Noto Naskh Arabic","Baloo Bhaijaan 2",serif;background:#fff;border:1px solid #eadfc8;'
    + 'border-radius:18px;padding:13px 15px;margin-bottom:10px;font-size:17px;line-height:2}'
    + '.saw{font-family:"Noto Naskh Arabic",Amiri,serif;font-weight:400;font-size:1.12em;line-height:1}'
    + '.ab2-q{background:#fff;border:2px solid #e3c766;border-radius:18px;padding:13px;margin-bottom:10px}'
    + '.ab2-q .qh{font-family:"Noto Naskh Arabic","Baloo Bhaijaan 2",sans-serif;font-size:16px;font-weight:800;color:#5a1626;'
    + 'margin-bottom:10px;display:flex;gap:8px;align-items:flex-start}'
    + '.ab2-q .qh i{font-style:normal;flex:none;width:28px;height:28px;border-radius:50%;background:#fff3d4;border:1px solid #e3c766;display:grid;place-items:center;font-weight:800;color:#5a1626;font-size:15px}'
    + '.ab2-opt{display:block;width:100%;text-align:right;background:#fffcf4;border:2px solid #eadfc8;border-radius:13px;'
    + 'padding:12px 13px;margin-bottom:8px;font-family:inherit;font-size:15px;font-weight:700;color:#2a1a16;cursor:pointer}'
    + '.ab2-opt.ok{border-color:#c9a227;background:#fff3d4;color:#4a1220}'
    + '.ab2-opt.no{border-color:#e9b4ae;background:#fdeceb;color:#8e1b15}'
    + '.ab2-fb{font-size:13px;font-weight:800;min-height:20px;color:#0f7a55}'
    + '.ab2-fb.no{color:#8e1b15}'
    + '.ab2-src{margin-top:6px;padding:10px 12px;border:1px dashed #d9be7e;border-radius:14px;background:#fff8e8;'
    + 'font-size:11px;line-height:1.9;color:#7a6257}'
    + '.ab2-src b{color:#5a1626}'
    + '.ab2-foot{display:flex;gap:8px;margin:6px 0 26px}'
    + '.ab2-btn{border:0;border-radius:14px;padding:13px 16px;font-family:inherit;font-weight:800;font-size:15px;cursor:pointer;flex:1}'
    + '.ab2-btn.p{background:linear-gradient(180deg,#74202f,#5a1626);color:#fff}'
    + '.ab2-btn.g{background:linear-gradient(180deg,#e3c766,#c9a227);color:#4a1220}'
    + '.ab2-conf{position:fixed;inset:0;pointer-events:none;z-index:470;overflow:hidden}'
    + '.ab2-conf i{position:absolute;width:9px;height:14px;border-radius:2px;animation:ab2-all 1.6s linear forwards}'
    + '@keyframes ab2-all{to{transform:translateY(110vh) rotate(540deg);opacity:.2}}'
    + '@media(max-width:720px){.ab2-body{padding:10px}.ab2-beat{font-size:16px;line-height:1.95}}';

  function styleOnce() {
    if (el('ab2Style')) return;
    var s = document.createElement('style'); s.id = 'ab2Style'; s.textContent = CSS;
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
    var box = document.createElement('div'); box.className = 'ab2-conf';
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
    if (el('ab2Ov')) return;
    var ov = document.createElement('div');
    ov.id = 'ab2Ov';
    ov.innerHTML = '<div class="ab2-bar"><button class="ab2-x" id="arX" type="button" aria-label="إغلاق">✕</button>'
      + '<b id="ab2Title">الأربعون النووية</b></div><div class="ab2-body" id="ab2Body"></div>';
    document.body.appendChild(ov);
    el('arX').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  }

  function stopAudio() {
    if (AUD) { try { AUD.pause(); } catch (e) {} }
    AUD = null;
  }
  function close() {
    stopAudio();
    if (el('ab2Ov')) el('ab2Ov').classList.remove('on');
  }

  function openList() {
    ensureOverlay(); styleOnce();
    el('ab2Title').textContent = 'الأربعون النووية';
    renderList();
    el('ab2Ov').classList.add('on');
  }

  function renderList() {
    var body = el('ab2Body');
    var h = '';
    DATA.items.forEach(function (it) {
      var b = beatsOf(it);
      var nq = b.reduce(function (a, x) { return a + x.quiz.length; }, 0);
      h += '<div class="ab2-card" data-n="' + it.n + '"><div class="num">' + D(it.n) + '</div>'
        + '<div class="t"><b>' + saw(it.title) + '</b>'
        + '<span>' + D(b.length) + ' وقفات · ' + D(nq) + ' أسئلة · المصدر على الكارت</span></div>'
        + '<button class="go" type="button">افتح</button></div>';
    });
    h += '<div class="ab2-src"><b>ملاحظة:</b> مفيش رسم للنبي ﷺ ولا للصحابة. الراوي بلال، والمشهد رمزي. '
      + 'وكل حديث بمصدره ورقم حديثه في آخر الكارت.</div>';
    body.innerHTML = h;
    body.scrollTop = 0;
    body.querySelectorAll('.ab2-card').forEach(function (c) {
      c.addEventListener('click', function () { openHadith(+c.getAttribute('data-n')); });
    });
  }

  function openHadith(n) {
    ensureOverlay(); styleOnce();
    CUR = byN(n); STEP = 0; NARR_DONE = false;
    if (!CUR) return;
    el('ab2Title').innerHTML = saw(CUR.title);
    el('ab2Ov').classList.add('on');
    renderStep();
  }

  function renderStep() {
    var body = el('ab2Body');
    var it = CUR;
    var beats = beatsOf(it);
    var h = '<div class="ab2-narr"><video class="ab2-vid" src="' + NARR_VIDEO + '" poster="' + PORTRAIT + '" muted playsinline webkit-playsinline preload="metadata" aria-label="بلال"></video>'
      + '<div class="ab2-bub">' + (STEP === 0 ? 'تعالى نسمع الحديث… أنا بلال هحكيلك.' : 'تمام! كمّل معايا…') + '</div>';
    if (it.audio) h += '<button class="ab2-play" id="ab2Play" type="button">▶ اسمع</button>';
    h += '</div>';

    for (var j = 0; j <= STEP; j++) {
      h += '<div class="ab2-beat">' + saw(beats[j].text) + '</div>';
      if (j === STEP && beats[j].quiz.length) {
        beats[j].quiz.forEach(function (q, qi) {
          h += '<div class="ab2-q" data-q="' + j + '-' + qi + '">'
            + '<div class="qh"><i>؟</i><span>' + saw(q.q) + '</span></div><div class="ab2-opts">';
          q.opts.forEach(function (o, oi) {
            h += '<button class="ab2-opt" type="button" data-oi="' + oi + '">' + saw(o) + '</button>';
          });
          h += '</div><div class="ab2-fb"></div></div>';
        });
      }
    }

    if (STEP >= beats.length - 1) {
      h += '<div class="ab2-src"><b>المصدر:</b> ' + esc(it.takhrij || '') + '<br>'
        + esc(DATA.matnSource || 'الأربعين النووية للإمام النووي') + '</div>';
      h += '<div class="ab2-foot"><button class="ab2-btn g" id="ab2Again" type="button">أعد من الأول</button>'
        + '<button class="ab2-btn p" id="ab2Back" type="button">رجوع لكل الأحاديث</button></div>';
    } else {
      h += '<div class="ab2-foot"><button class="ab2-btn g" id="ab2Next" type="button">كمّل</button></div>';
    }

    body.innerHTML = h;
    if (STEP === 0 && !NARR_DONE) { NARR_DONE = true; playNarr(body); }

    body.querySelectorAll('.ab2-q').forEach(function (qEl) {
      var parts = qEl.getAttribute('data-q').split('-');
      var bj = +parts[0], qi = +parts[1];
      var q = beats[bj].quiz[qi];
      var fb = qEl.querySelector('.ab2-fb');
      qEl.querySelectorAll('.ab2-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var oi = +btn.getAttribute('data-oi');
          if (oi === q.ans) {
            btn.classList.add('ok');
            fb.className = 'ab2-fb';
            fb.textContent = 'صح! برافو عليك';
            qEl.querySelectorAll('.ab2-opt').forEach(function (x) { x.disabled = true; });
            celebrate();
          } else {
            btn.classList.add('no');
            fb.className = 'ab2-fb no';
            fb.textContent = 'مش دي الإجابة — جرّب تاني بهدوء';
            setTimeout(function () { btn.classList.remove('no'); btn.disabled = true; }, 700);
          }
        });
      });
    });

    var pl = el('ab2Play');
    if (pl) pl.addEventListener('click', function () {
      stopAudio();
      try {
        AUD = new Audio(BASE + 'audio/' + it.audio);
        AUD.play().catch(function () {});
      } catch (e) {}
    });

    var nx = el('ab2Next');
    if (nx) nx.addEventListener('click', function () { STEP++; renderStep(); body.scrollTop = body.scrollHeight; });
    var ag = el('ab2Again');
    if (ag) ag.addEventListener('click', function () { STEP = 0; NARR_DONE = false; renderStep(); body.scrollTop = 0; });
    var bk = el('ab2Back');
    if (bk) bk.addEventListener('click', function () { stopAudio(); el('ab2Title').textContent = 'الأربعين النووية'; renderList(); });

    body.scrollTop = body.scrollHeight;
  }

  /* ===== الأزرار في الواجهتين (نفس معرّفات القسم القديم) ===== */
  function injectTeacherBtn() {
    var bar = document.querySelector('.topbar .inner');
    if (!bar || bar.querySelector('#arBtn')) return;
    var b = document.createElement('button');
    b.id = 'arBtn';
    b.type = 'button';
    b.className = 'ar-cta';
    b.innerHTML = '<span class="ico">🕌</span> الأربعين النووية';
    b.title = 'الأربعين النووية: كارت لكل حديث + وقفات + سؤال بعد كل وقفة + المصدر';
    b.addEventListener('click', openList);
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
    b.innerHTML = '<span class="ico">🕌</span><span>الأربعون النووية<small>كروت بلال + أسئلة</small></span>';
    b.addEventListener('click', openList);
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
  setTimeout(function () { injectTeacherBtn(); injectStudentBtn(); }, 600);

  window.Arbaeen = {
    open: openList,
    list: openList,
    go: function (n) { ensureOverlay(); styleOnce(); openHadith(+n); },
    close: close,
    state: function () { return { cur: CUR ? CUR.n : null, step: STEP }; }
  };
})();
