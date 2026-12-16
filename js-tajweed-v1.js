/* js-tajweed-v1.js — قسم «التجويد»: دروس التجويد الميسّرة + بنك أسئلة التجويد (١٣٠ سؤال بعد حذف المكرر)
   الأسئلة والدروس موجودة أصلًا في السبورة، واتنقلت هنا في قسم مستقل.
   كل سؤال مكتوب معاه مصدره وشرح الإجابة. */
(function () {
  'use strict';
  /* نسخة داخلية من دروس التجويد — صفحة التلميذ مش بتحمّل js-teacher-v13.js */
  var TJ_LESSONS = [
    { t: 'الغُنّة', d: 'صوت جميل يخرج من الأنف عند النون والميم المشددتين، بمقدار حركتين.', ex: 'إِنَّ — ثُمَّ', c: '#c2185b' },
    { t: 'القلقلة', d: 'اهتزاز خفيف في الصوت عند نطق حرف ساكن من حروف (قُطْبُ جَدٍّ).', ex: 'قُلْ — يَلِدْ — أَحَدٌ', c: '#e08b00' },
    { t: 'الإدغام بغنة', d: 'نُدخل النون الساكنة أو التنوين في الحرف التالي مع غنة، وحروفه (ي ن م و).', ex: 'مَن يَعْمَلْ', c: '#7b3fa0' },
    { t: 'الإدغام بغير غنة', d: 'نُدخل النون الساكنة أو التنوين في اللام أو الراء بغير غنة.', ex: 'مِن رَّبِّهِمْ', c: '#8e4fb5' },
    { t: 'الإقلاب', d: 'النون الساكنة أو التنوين تُقلب ميمًا مخفاة عند الباء مع غنة.', ex: 'أَنۢبِئْهُمْ — سَمِيعٌۢ بَصِيرٌ', c: '#e64a19' },
    { t: 'الإخفاء', d: 'ننطق النون الساكنة أو التنوين بين الإظهار والإدغام مع بقاء الغنة.', ex: 'مِن قَبْلِ — أَنْعَمْتَ', c: '#00897b' },
    { t: 'المد الطبيعي', d: 'نمدّ الصوت بمقدار حركتين عند حروف المد (ا و ي).', ex: 'قَالَ — يَقُولُ — قِيلَ', c: '#1565c0' },
    { t: 'المد الواجب المتصل', d: 'حرف المد وحرف الهمزة في كلمة واحدة، نمدّه ٤ أو ٥ حركات.', ex: 'جَآءَ — السَّمَآءِ', c: '#0d3f8f' },
    { t: 'المد اللازم', d: 'حرف المد بعده حرف ساكن أو مشدد، نمدّه ٦ حركات.', ex: 'الضَّآلِّينَ', c: '#0d3f8f' },
    { t: 'اللام الشمسية', d: 'تُكتب ولا تُنطق، والحرف الذي بعدها يكون مشددًا.', ex: 'الشَّمْسُ — الصَّمَدُ', c: '#9aa8a4' },
    { t: 'همزة الوصل', d: 'تُنطق في بداية الكلام وتسقط إذا وصلناها بما قبلها.', ex: 'ٱللَّهُ — ٱلْحَمْدُ', c: '#9aa8a4' }
  ];


  var KIND = {
    fixed: 'ثابت', rule: 'حكم', ap: 'أحكام', letters: 'حروف',
    odd: 'شاذ', meem: 'الميم', count: 'عدد', last: 'آخر آية', next: 'الآية التالية',
    complete: 'إكمال الآية', which: 'أي سورة', place: 'مكية/مدنية', first: 'أول آية'
  };
  var LET = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];

  function arNum(n) {
    var d = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
    return String(n).replace(/\d/g, function (c) { return d[+c]; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var CSS = ''
    + '#tajweedCard{font-family:inherit;color:#1f3a35}'
    + '#tajweedCard .tj-bar{position:sticky;top:0;z-index:5;background:rgba(250,247,255,.98);'
    + 'padding:8px 2px 6px;border-bottom:1px solid #e7e0f3}'
    + '#tajweedCard .tj-scroll{display:flex;gap:6px;overflow-x:auto;overflow-y:hidden;padding-bottom:6px;-webkit-overflow-scrolling:touch}'
    + '#tajweedCard .tj-scroll::-webkit-scrollbar{height:4px}'
    + '#tajweedCard .tj-scroll::-webkit-scrollbar-thumb{background:#cfc4e4;border-radius:4px}'
    + '#tajweedCard .tj-chip{flex:0 0 auto;border:1px solid #d9cfea;background:#fff;color:#4a3a6a;border-radius:999px;'
    + 'padding:7px 13px;font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer;white-space:nowrap}'
    + '#tajweedCard .tj-chip.on{background:#6b3fa0;border-color:#6b3fa0;color:#fff}'
    + '#tajweedCard .tj-count{display:block;font-size:11.5px;font-weight:800;color:#6a817d;margin-top:2px}'
    + '#tajweedCard .tj-intro{background:#f7f3ff;border:1px solid #e3d9f5;border-radius:16px;padding:11px 13px;'
    + 'font-size:13.5px;line-height:1.85;color:#3a2f52;margin:8px 0 12px}'
    + '#tajweedCard .tj-h2{font-size:15px;font-weight:800;color:#4a2a78;margin:14px 0 8px;display:flex;align-items:center;gap:6px}'
    + '#tajweedCard .tj-lesson{background:#fff;border:2px solid #e6dff5;border-radius:16px;padding:10px 12px;margin-bottom:8px}'
    + '#tajweedCard .tj-lesson b{display:block;font-size:15.5px;font-weight:800;margin-bottom:2px}'
    + '#tajweedCard .tj-lesson p{margin:0;font-size:13.5px;line-height:1.8;color:#33403c}'
    + '#tajweedCard .tj-ex{font-family:"Amiri Quran","Amiri",serif;font-size:19px;color:#8a7a4a;margin-top:4px;line-height:1.9}'
    + '#tajweedCard .tj-q{background:#fff;border:1px solid #e2dcf0;border-radius:16px;padding:11px 12px;margin-bottom:10px;'
    + 'box-shadow:0 6px 16px rgba(60,40,100,.05)}'
    + '#tajweedCard .tj-q.hide{display:none}'
    + '#tajweedCard .tj-qhead{display:flex;align-items:center;gap:6px;margin-bottom:6px}'
    + '#tajweedCard .tj-num{font-size:11.5px;font-weight:800;color:#fff;background:#6b3fa0;border-radius:999px;padding:3px 8px}'
    + '#tajweedCard .tj-kind{font-size:11.5px;font-weight:800;color:#5b4a86;background:#efe9fb;border-radius:999px;padding:3px 8px}'
    + '#tajweedCard .tj-qtext{font-size:15.5px;font-weight:800;line-height:1.6;margin:0 0 8px}'
    + '#tajweedCard .tj-opt{display:flex;gap:8px;align-items:flex-start;border:1px solid #e7e2f2;background:#fcfbff;'
    + 'border-radius:12px;padding:7px 10px;margin-bottom:6px;font-size:14px;line-height:1.6}'
    + '#tajweedCard .tj-opt i{font-style:normal;font-weight:800;color:#6b3fa0;flex:0 0 auto}'
    + '#tajweedCard .tj-opt.ok{border-color:#e7e2f2;background:#fcfbff}'
    + '#tajweedCard .tj-ans{display:none;margin-top:6px;font-size:13px;line-height:1.8;color:#1d3b33;'
    + 'background:#f2fbf6;border:1px solid #cfeedd;border-radius:12px;padding:8px 10px}'
    + '#tajweedCard .tj-q.show .tj-ans{display:block}'
    + '#tajweedCard .tj-q.show .tj-opt.ok{border-color:#6cc79c;background:#dcf5e7;font-weight:800}'
    + '#tajweedCard .tj-act{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}'
    + '#tajweedCard .tj-btn{border:1px solid #d9cfea;background:#fff;color:#4a3a6a;border-radius:12px;'
    + 'padding:8px 13px;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer}'
    + '#tajweedCard .tj-btn.primary{background:#6b3fa0;border-color:#6b3fa0;color:#fff}'
    + '#tajweedCard .tj-src{font-size:11.5px;color:#6a817d;margin-top:6px}'
    + '#tajweedCard .tj-live{display:none;position:sticky;top:0;z-index:6;background:#1f4d45;color:#fff;'
    + 'border-radius:14px;padding:10px 12px;margin-bottom:10px;font-size:13.5px;font-weight:800;line-height:1.7}'
    + '#tajweedCard .tj-live.on{display:block}'
    + '#tajweedCard .tj-live .tj-btn{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.45);color:#fff}'
    + '#tajweedCard .tj-live .tj-btn.primary{background:#fff;color:#1f4d45;border-color:#fff}'
    + '#tajweedCard .tj-live-q{font-weight:700;font-size:13px;opacity:.95;margin:4px 0 8px}'
    /* دروس التجويد بقت في القسم الجديد، فالزرار القديم في شريط القرآن بيتشال */
    + '#tjBtn{display:none!important}';

  function build() {
    if (document.getElementById('tajweedCard')) return;
    var QD = (window.QUIZ_DATA && window.QUIZ_DATA.tajweed) || [];
    if (!QD.length) return;

    var st = document.createElement('style');
    st.id = 'tajCss';
    st.textContent = CSS;
    document.head.appendChild(st);

    var wrap = document.createElement('div');
    wrap.id = 'tajweedCard';
    wrap.style.display = 'none';

    var kinds = [];
    for (var i = 0; i < QD.length; i++) if (kinds.indexOf(QD[i].k) < 0) kinds.push(QD[i].k);

    var html = '<div class="tj-live" id="tjLive"><div>السؤال معروض على التلاميذ 📱</div>' +
      '<div class="tj-live-q" id="tjLiveQ"></div>' +
      '<div class="tj-act"><button class="tj-btn primary" type="button" id="tjReveal">أظهر الإجابة الصحيحة</button>' +
      '<button class="tj-btn" type="button" id="tjClear">مسح السؤال</button></div></div>';

    html += '<div class="tj-intro"><b>قسم التجويد</b><br>' +
      'دروس مبسّطة في أحكام التجويد، وبنك أسئلة التجويد (' + arNum(QD.length) + ' سؤال). ' +
      'كل سؤال مكتوب معاه إجابته ومصدره، وتقدري ترسليه للتلاميذ من هنا مباشرة.</div>';

    var lessons = (typeof TAJWEED_LESSONS !== 'undefined' && TAJWEED_LESSONS) ? TAJWEED_LESSONS : TJ_LESSONS;
    if (lessons.length) {
      html += '<div class="tj-h2">📘 دروس التجويد الميسّرة</div>';
      for (var li = 0; li < lessons.length; li++) {
        var l = lessons[li];
        html += '<div class="tj-lesson"><b style="color:' + esc(l.c) + '">' + esc(l.t) + '</b>' +
          '<p>' + esc(l.d) + '</p>' +
          '<div class="tj-ex">' + esc(l.ex) + '</div></div>';
      }
      html += '<div class="tj-src">المرجع: tjwid.com/tjweed — quranweblearning.com (شرح مبسّط للأطفال).</div>';
    }

    html += '<div class="tj-h2">❓ بنك أسئلة التجويد</div>' +
      '<div class="tj-bar"><div class="tj-scroll" id="tjBar">' +
      '<button class="tj-chip on" type="button" data-k="*">الكل</button>';
    for (var ki = 0; ki < kinds.length; ki++) {
      html += '<button class="tj-chip" type="button" data-k="' + esc(kinds[ki]) + '">' +
        esc(KIND[kinds[ki]] || kinds[ki]) + '</button>';
    }
    html += '</div><span class="tj-count" id="tjCount"></span></div>';

    for (var q = 0; q < QD.length; q++) {
      var it = QD[q];
      html += '<article class="tj-q" data-k="' + esc(it.k) + '" data-i="' + q + '">' +
        '<div class="tj-qhead"><span class="tj-num">' + arNum(q + 1) + '</span>' +
        '<span class="tj-kind">' + esc(KIND[it.k] || it.k) + '</span></div>' +
        '<p class="tj-qtext">' + esc(it.q) + '</p>';
      for (var o = 0; o < it.opts.length; o++) {
        html += '<div class="tj-opt' + (o === it.a ? ' ok' : '') + '"><i>' + LET[o] + ')</i><span>' + esc(it.opts[o]) + '</span></div>';
      }
      html += '<div class="tj-ans"><b>الإجابة:</b> ' + esc(LET[it.a] + ') ' + it.opts[it.a]) +
        (it.why ? '<br><b>لماذا:</b> ' + esc(it.why) : '') +
        '<br><b>المصدر:</b> ' + esc(it.ref || it.src || 'مراجع التجويد المذكورة في السبورة') + '</div>' +
        '<div class="tj-act">' +
        '<button class="tj-btn primary" type="button" data-send="' + q + '">أرسل للتلاميذ</button>' +
        '<button class="tj-btn" type="button" data-toggle="1">أظهر الإجابة</button>' +
        '</div></article>';
    }

    wrap.innerHTML = html;
    document.body.appendChild(wrap);

    function count() {
      var shown = wrap.querySelectorAll('.tj-q:not(.hide)').length;
      var el = document.getElementById('tjCount');
      if (el) el.textContent = arNum(shown) + ' من ' + arNum(QD.length) + ' سؤال';
    }
    count();

    function liveText(txt) {
      var box = document.getElementById('tjLive');
      var q = document.getElementById('tjLiveQ');
      if (q) q.textContent = txt || '';
      if (box) box.classList.add('on');
    }

    function sendQ(idx) {
      var it = QD[idx];
      if (!it) return;
      if (typeof T === 'undefined' || typeof publishState !== 'function') {
        alert('افتحي السبورة من صفحة المعلمة عشان السؤال يوصل للتلاميذ.');
        return;
      }
      T.qid = (T.qid || 0) + 1;
      T.question = {
        id: T.qid, bank: true, text: it.q,
        options: it.opts.map(function (label, i) { return { k: LET[i], label: label }; }),
        src: it.ref || it.src || '', kind: it.k || '', why: it.why || ''
      };
      T.correct = it.a; T.reveal = false; T.answers = {};
      var b = document.getElementById('qBuilder'), l = document.getElementById('qLive');
      if (b) b.style.display = 'none';
      if (l) l.style.display = '';
      var lt = document.getElementById('qLiveText');
      if (lt) lt.textContent = it.q;
      var ls = document.getElementById('qLiveSrc');
      if (ls) ls.textContent = 'المصدر: ' + (it.ref || it.src || '');
      publishState();
      if (typeof renderBars === 'function') renderBars();
      if (typeof toast === 'function') toast('ظهر السؤال على أجهزة التلاميذ 📱');
      liveText(it.q);
    }

    wrap.addEventListener('click', function (e) {
      var t = e.target;
      var chip = t.closest ? t.closest('.tj-chip') : null;
      if (chip) {
        var k = chip.getAttribute('data-k');
        var chips = wrap.querySelectorAll('.tj-chip');
        for (var c = 0; c < chips.length; c++) chips[c].classList.remove('on');
        chip.classList.add('on');
        var cards = wrap.querySelectorAll('.tj-q');
        for (var j = 0; j < cards.length; j++) {
          var show = (k === '*') || (cards[j].getAttribute('data-k') === k);
          if (show) cards[j].classList.remove('hide'); else cards[j].classList.add('hide');
        }
        count();
        var body = wrap.parentNode;
        if (body && body.scrollTo) body.scrollTo(0, 0);
        return;
      }
      var sb = t.closest ? t.closest('[data-send]') : null;
      if (sb) { sendQ(+sb.getAttribute('data-send')); return; }
      var tg = t.closest ? t.closest('[data-toggle]') : null;
      if (tg) {
        var card = tg.closest('.tj-q');
        if (card) card.classList.toggle('show');
        return;
      }
      if (t.id === 'tjReveal') {
        if (typeof T === 'undefined' || !T.question) return;
        T.reveal = true;
        if (typeof publishState === 'function') publishState();
        if (typeof renderBars === 'function') renderBars();
        if (window.sfxCelebrate) window.sfxCelebrate();
        if (typeof toast === 'function') toast('تم إظهار الإجابة الصحيحة');
        return;
      }
      if (t.id === 'tjClear') {
        if (typeof T !== 'undefined') { T.question = null; T.reveal = false; T.answers = {}; }
        if (typeof publishState === 'function') publishState();
        if (typeof renderBars === 'function') renderBars();
        var lb = document.getElementById('qLive');
        if (lb) lb.style.display = 'none';
        var bd = document.getElementById('qBuilder');
        if (bd) bd.style.display = '';
        var box = document.getElementById('tjLive');
        if (box) box.classList.remove('on');
        return;
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
  setTimeout(build, 400);
  setTimeout(build, 1500);

  /* ===== زرار «التجويد» في صفحة التلميذ ===== */
  var STU_CSS = '#tjStuOv{position:fixed;inset:0;z-index:820;display:none;background:rgba(18,28,24,.62);padding:10px}'
    + '#tjStuOv.on{display:flex;align-items:flex-start;justify-content:center}'
    + '#tjStuSheet{width:min(760px,100%);max-height:100%;overflow:auto;background:#fbf9ff;border-radius:20px;box-shadow:0 20px 50px rgba(0,0,0,.35)}'
    + '#tjStuHead{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:10px 12px;background:#5b2f7a;color:#fff;font-weight:800;font-size:17px;border-radius:20px 20px 0 0}'
    + '#tjStuHead b{flex:1;font-family:inherit}'
    + '#tjStuHead button{border:0;background:rgba(255,255,255,.18);color:#fff;font-size:18px;width:34px;height:34px;border-radius:10px;cursor:pointer;font-family:inherit}'
    + '#tjStuBody{padding:10px}'
    + '#tjStuBody [data-send]{display:none!important}';

  function stuShell() {
    var ov = document.getElementById('tjStuOv');
    if (ov) return ov;
    var st = document.createElement('style'); st.id = 'tjStuCss'; st.textContent = STU_CSS;
    document.head.appendChild(st);
    ov = document.createElement('div');
    ov.id = 'tjStuOv';
    ov.innerHTML = '<div id="tjStuSheet"><div id="tjStuHead"><b>التجويد</b>' +
      '<button type="button" id="tjStuX" aria-label="إغلاق">✕</button></div><div id="tjStuBody"></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.id === 'tjStuX') closeStu();
    });
    return ov;
  }
  function openStu() {
    build();
    var ov = stuShell();
    var wrap = document.getElementById('tajweedCard'), body = document.getElementById('tjStuBody');
    if (!wrap || !body) return;
    body.appendChild(wrap);
    wrap.style.display = '';
    ov.classList.add('on');
  }
  function closeStu() {
    var ov = document.getElementById('tjStuOv'), wrap = document.getElementById('tajweedCard');
    if (ov) ov.classList.remove('on');
    if (wrap) { wrap.style.display = 'none'; document.body.appendChild(wrap); }
  }
  function injectStudentBtn() {
    var head = document.querySelector('.student .stu-head');
    if (!head) return;
    var b = document.getElementById('tjStuBtn');
    if (!b) {
      b = document.createElement('button');
      b.id = 'tjStuBtn';
      b.type = 'button';
      b.className = 'ar-stu-cta';
      b.innerHTML = '<span class="ico">📚</span><span>التجويد<small>دروس وأسئلة بمصادرها</small></span>';
      if(!b.__wired){ b.addEventListener('click', openStu); b.__wired=1; }
    }
    var anchor = document.querySelector('#noorStuBtn') || document.querySelector('#qsStuBtn') || document.querySelector('#salamStuBtn');
    if (anchor && anchor.parentNode) {
      if (b.previousSibling !== anchor) anchor.parentNode.insertBefore(b, anchor.nextSibling);
    } else if (b.parentNode !== head.parentNode) {
      head.parentNode.insertBefore(b, head.nextSibling);
    }
  }
  function patchRenders() {
    if (window.renderStudent && !window.renderStudent.__tj) {
      var rs = window.renderStudent;
      window.renderStudent = function (root, code) { rs(root, code); injectStudentBtn(); };
      window.renderStudent.__tj = 1;
    }
  }
  patchRenders();
  document.addEventListener('DOMContentLoaded', patchRenders);
  [600, 1000, 1700, 2700].forEach(function (t) { setTimeout(injectStudentBtn, t); });

  if (!window.__tjDeleg) { window.__tjDeleg = 1; document.addEventListener('click', function (e) { var t = e.target && e.target.closest ? e.target.closest('#tjStuBtn') : null; if (t) { e.preventDefault(); openStu(); } }, true); }
  window.TajweedSection = { build: build, openStudent: openStu };
})();
