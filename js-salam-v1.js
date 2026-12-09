/* js-salam-v1.js — لعبة «سلم الآيات»: شاشة المعلمة + شاشة التلميذ + المزامنة
   النص كله من window.SURAH_DATA (نفس مصدر السبورة). مفيش أي نص مؤلَّف. */
(function () {
  'use strict';
  var C = window.SalamCore;
  if (!C) return;
  var CFG = C.CFG;

  var D = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  function mmss(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return D((m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s);
  }
  function el(id) { return document.getElementById(id); }
  /* الاسم اللي بيروح على الشبكة: أول كلمة بس — الاسم الكامل بيفضل على جهاز التلميذ */
  function storedName() {
    try {
      var s = String(store.get('name', '') || '').trim();
      return s ? s.split(/\s+/)[0].slice(0, 14) : '';
    } catch (e) { return ''; }
  }
  function storedSurah() { try { return +store.get('surah', 112) || 112; } catch (e) { return 112; } }
  function lenClass(t) {
    var n = (t || '').length;
    return n < 45 ? 'sl-l1' : n < 90 ? 'sl-l2' : n < 150 ? 'sl-l3' : n < 240 ? 'sl-l4' : 'sl-l5';
  }
  function nowSec() { return Date.now() / 1000; }
  function muted() { try { return typeof SOUND !== 'undefined' && SOUND === false; } catch (e) { return false; } }

  /* ===== صوت الاحتفال (ملف اللعبة بس، مش صوت السبورة) ===== */
  var WIN_AUDIO = null, winPrimed = false;
  function winAudio() {
    if (WIN_AUDIO) return WIN_AUDIO;
    if (!window.SALAM_SFX || !window.SALAM_SFX.win) return null;
    try {
      var b = atob(window.SALAM_SFX.win), a = new Uint8Array(b.length);
      for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
      WIN_AUDIO = new Audio(URL.createObjectURL(new Blob([a], { type: 'audio/mpeg' })));
      WIN_AUDIO.preload = 'auto';
      WIN_AUDIO.volume = 1;
      WIN_AUDIO.load();
    } catch (e) { WIN_AUDIO = null; }
    return WIN_AUDIO;
  }
  function primeWin() {
    var a = winAudio();
    if (!a || winPrimed) return;
    winPrimed = true;
    try {
      var v = a.volume; a.volume = 0.001;
      var p = a.play();
      if (p && p.then) p.then(function () { a.pause(); a.currentTime = 0; a.volume = v; }).catch(function () { a.volume = v; });
      else { a.pause(); a.currentTime = 0; a.volume = v; }
    } catch (e) {}
  }
  function playWin() {
    try { window.__salamWinPlayed = (window.__salamWinPlayed || 0) + 1; } catch (e) {}
    if (muted()) return;
    var a = winAudio();
    if (!a) return;
    try { a.pause(); a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }

  var TROOM = null, SROOM = null;
  var LOG = [];
  function logit(dir, kind, extra) { LOG.push({ dir: dir, kind: kind, ts: Date.now(), extra: extra === undefined ? null : extra }); if (LOG.length > 60) LOG.shift(); }

  var G = { surah: 0, game: null, prog: null, who: '', done: false, celebrated: false };
  var P = { game: null, part: 0, placed: 0, used: [], deck: [], placedAll: 0, mistakes: 0, t0: 0, elapsed: 0, done: false, tick: null, trans: false };

  /* ================= المزامنة ================= */
  function patchRoom() {
    var R = (typeof Room !== 'undefined') ? Room : window.Room;
    if (!R || !R.prototype || R.prototype.__salam) return;
    var orig = R.prototype.connect;
    R.prototype.connect = function () {
      orig.call(this);
      var self = this, c = this.client;
      if (!c) return;
      if (self.role === 'teacher') TROOM = self; else SROOM = self;
      c.on('message', function (t, payload) {
        var kind = t.slice(self.topic.length);
        if (kind.indexOf('salam-') !== 0) return;
        var obj = null;
        logit('in', kind, self.role);
        try { obj = JSON.parse(payload.toString()); } catch (e) { return; }
        if (self.role === 'teacher') onTeacherMsg(kind, obj); else onStudentMsg(kind, obj);
      });
      c.on('connect', function () {
        logit('conn', self.role);
        if (self.role === 'teacher') {
          self.sub(self.topic + 'salam-prog');
          self.sub(self.topic + 'salam-ask');
          if (G.game) pubStart();
        } else {
          self.sub(self.topic + 'salam-start');
          self.sub(self.topic + 'salam-end');
          self.publish(self.topic + 'salam-ask', { name: storedName(), ts: Date.now() });
        }
      });
    };
    R.prototype.__salam = 1;
  }

  function pubStart() {
    if (!TROOM || !TROOM.connected || !G.game) return;
    TROOM.publish(TROOM.topic + 'salam-start', { game: G.game, ts: Date.now() });
  }
  function pubEnd() {
    if (!TROOM || !TROOM.connected) return;
    TROOM.publish(TROOM.topic + 'salam-end', { gid: G.game ? G.game.gid : '', ts: Date.now() });
  }
  function pubProg(extra) {
    if (!SROOM || !SROOM.connected || !P.game) return;
    var msg = {
      gid: P.game.gid, name: storedName() || 'تلميذ',
      part: P.part, placed: P.placed, placedAll: P.placedAll, total: P.game.total,
      mistakes: P.mistakes, elapsed: P.elapsed, done: P.done, trans: P.trans, ts: Date.now()
    };
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) msg[k] = extra[k];
    SROOM.publish(SROOM.topic + 'salam-prog', msg);
  }

  function onTeacherMsg(kind, msg) {
    if (kind === 'salam-prog') {
      if (!G.game || !msg || msg.gid !== G.game.gid) return;
      if (msg.reset) { G.prog = null; G.done = false; G.celebrated = false; }
      var prevPart = G.prog ? G.prog.part : 0;
      G.who = msg.name || G.who;
      G.prog = {
        part: msg.part || 0, placed: msg.placed || 0, placedAll: msg.placedAll || 0,
        total: msg.total || G.game.total, mistakes: msg.mistakes || 0, elapsed: msg.elapsed || 0, at: Date.now()
      };
      if (msg.part > prevPart) toast('خلص الجزء ' + D(prevPart + 1) + ' — بدأ الجزء ' + D(msg.part + 1) + ' 🪜');
      if (msg.done && !G.done) {
        G.done = true;
        if (!G.celebrated) {
          G.celebrated = true;
          playWin();
          try { confetti(60); } catch (e) {}
          toast('خلص ' + (G.who || 'التلميذ') + ' السورة كلها صح 🎉');
        }
      }
      if (!msg.done) G.done = false;
      renderMonitor(true);
    } else if (kind === 'salam-ask') {
      if (G.game) { pubStart(); if (msg && msg.name) { G.who = msg.name; renderMonitor(true); } }
    }
  }

  function onStudentMsg(kind, msg) {
    if (kind === 'salam-start') {
      if (!msg || !msg.game || !msg.game.parts || !msg.game.parts.length) return;
      var fresh = !P.game || P.game.gid !== msg.game.gid;
      P.game = msg.game;
      if (fresh) {
        P.part = 0; P.placed = 0; P.used = []; P.placedAll = 0; P.mistakes = 0;
        P.done = false; P.trans = false; P.t0 = nowSec(); P.elapsed = 0;
        P.deck = C.deckOf(P.game.parts[0], P.used);
        if (el('slSBody')) el('slSBody').scrollTop = 0;
      }
      ensureStudent();
      el('slSOvl').classList.add('on');
      renderStudent();
      startStudentTimer();
      primeWin();
      if (fresh) {
        try { if (window.sfxChime) window.sfxChime(); } catch (e) {}
        toast('بدأت لعبة سلم الآيات 🪜');
      }
    } else if (kind === 'salam-end') {
      if (P.game && msg && msg.gid && msg.gid !== P.game.gid) return;
      stopStudentTimer();
      if (el('slSOvl')) el('slSOvl').classList.remove('on');
      if (el('slSWin')) el('slSWin').classList.remove('on');
      P.game = null; P.deck = [];
      toast('المعلمة أنهت لعبة سلم الآيات');
    }
  }

  /* ================= شاشة المعلمة ================= */
  function ensureTeacher() {
    if (el('slTOvl')) return;
    var wrap = document.createElement('div');
    wrap.className = 'sl-ovl sl-auto';
    wrap.id = 'slTOvl';
    wrap.innerHTML =
      '<div class="sl-sheet">' +
        '<div class="sl-bar">' +
          '<div class="sl-title"><span class="ico">🪜</span> سلم الآيات</div>' +
          '<span class="sl-part hidden" id="slTPart"></span>' +
          '<div class="sl-sub" id="slTSub"></div>' +
          '<span class="grow"></span>' +
          '<span class="sl-timer" id="slTTimer">⏱ ٠٠:٠٠</span>' +
          '<button class="btn sm sl-x" id="slTClose" type="button">✖<span class="sl-x-t"> إغلاق</span></button>' +
        '</div>' +
        '<div class="sl-body">' +
          '<div class="sl-tools">' +
            '<label class="lbl" for="slTSurah">السورة</label>' +
            '<select id="slTSurah"></select>' +
            '<span class="chip" id="slTPartsChip">٨ أجزاء</span>' +
            '<label class="sl-chk"><input type="checkbox" id="slTShuffle"> ترتيب عشوائي كل مرة</label>' +
            '<button class="btn primary" id="slTStart" type="button">▶ ابدأ اللعبة على جهاز التلميذ</button>' +
            '<button class="btn sm" id="slTRestart" type="button">↺ إعادة</button>' +
            '<button class="btn sm" id="slTStop" type="button">■ إنهاء</button>' +
          '</div>' +
          '<div class="sl-monitor">' +
            '<div class="sl-mon-head">' +
              '<span class="sl-live off" id="slTLive"><i></i> غير متصل</span>' +
              '<b id="slTWho">متابعة الطالب</b>' +
              '<span class="sl-src">كل خطوة تظهر هنا لحظة بلحظة</span>' +
            '</div>' +
            '<div class="sl-stats">' +
              '<div class="sl-stat"><span>اللي وصله في السورة</span><b id="slTScore">—</b></div>' +
              '<div class="sl-stat"><span>الوقت</span><b id="slTTime">٠٠:٠٠</b></div>' +
              '<div class="sl-stat"><span>الآيات الباقية</span><b id="slTLeft">—</b></div>' +
              '<div class="sl-stat"><span>محاولات غير موفقة</span><b id="slTMiss">—</b></div>' +
            '</div>' +
            '<div class="sl-prog"><i id="slTBar"></i></div>' +
            '<div class="sl-ladder" id="slTLadder"></div>' +
            '<div class="sl-hint">✔ الكارت اللي الطالب يدوس عليه يطلع فوق، والمعلمة بتشوف الحركة على شاشتها.</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);

    var sel = el('slTSurah');
    sel.innerHTML = C.surahList().map(function (n) {
      var i = C.surahInfo(n);
      return '<option value="' + n + '">' + (i ? i.name : n) + ' (' + (i ? i.versesCount : 0) + ')</option>';
    }).join('');
    sel.addEventListener('change', function () {
      G.surah = +sel.value;
      try { store.set('salamSurah', G.surah); } catch (e) {}
      syncPartsChip(); renderMonitor();
    });
    el('slTShuffle').checked = !!CFG.SHUFFLE_EVERY_ROUND;
    el('slTShuffle').addEventListener('change', function () {
      CFG.SHUFFLE_EVERY_ROUND = el('slTShuffle').checked;
      try { store.set('salamShuffle', CFG.SHUFFLE_EVERY_ROUND); } catch (e) {}
    });
    el('slTStart').addEventListener('click', function () { primeWin(); startGame(); });
    el('slTRestart').addEventListener('click', function () { primeWin(); startGame(); });
    el('slTStop').addEventListener('click', function () {
      G.game = null; G.prog = null; G.done = false; G.celebrated = false; G.who = '';
      pubEnd(); renderMonitor();
      toast('تم إنهاء اللعبة');
    });
    el('slTClose').addEventListener('click', function () { el('slTOvl').classList.remove('on'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && el('slTOvl')) el('slTOvl').classList.remove('on'); });
  }

  function syncPartsChip() {
    var n = C.partsCount(G.surah) || 1;
    el('slTPartsChip').textContent = n > 1 ? (D(n) + ' أجزاء') : 'جزء واحد';
  }

  function startGame() {
    G.game = C.buildSurah(G.surah, { shuffle: !!CFG.SHUFFLE_EVERY_ROUND });
    G.prog = null; G.done = false; G.celebrated = false; G.who = '';
    if (!G.game) { toast('تعذر تحميل السورة'); return; }
    pubStart();
    renderMonitor();
    toast('ظهرت اللعبة على جهاز التلميذ 🪜');
  }

  function openTeacher() {
    ensureTeacher();
    G.surah = G.surah || storedSurah();
    if (!C.surahInfo(G.surah)) G.surah = C.surahList()[0];
    try {
      var sh = store.get('salamShuffle', null);
      if (sh !== null) { CFG.SHUFFLE_EVERY_ROUND = !!sh; el('slTShuffle').checked = !!sh; }
    } catch (e) {}
    el('slTSurah').value = String(G.surah);
    syncPartsChip();
    el('slTOvl').classList.add('on');
    renderMonitor();
    if (G.game) pubStart();
  }

  function renderMonitor(keepScroll) {
    if (!el('slTLadder')) return;
    var g = G.game, prog = G.prog;
    var total = g ? g.total : 0;
    var doneAll = prog ? Math.min(prog.placedAll, total) : 0;
    var partIdx = prog ? Math.min(prog.part, (g ? g.parts.length - 1 : 0)) : 0;
    var part = g ? g.parts[partIdx] : null;

    el('slTSub').textContent = g ? ('سورة ' + g.name + ' · ' + D(total) + ' آية') : 'اختر السورة وابدأ اللعبة';
    var badge = el('slTPart');
    if (g && g.parts.length > 1) {
      badge.classList.remove('hidden');
      badge.textContent = 'الجزء ' + D(partIdx + 1) + ' من ' + D(g.parts.length);
    } else { badge.classList.add('hidden'); }

    el('slTScore').textContent = g ? (D(doneAll) + ' من ' + D(total)) : '—';
    el('slTLeft').textContent = g ? D(total - doneAll) : '—';
    el('slTMiss').textContent = prog ? D(prog.mistakes) : '—';
    el('slTBar').style.width = g ? Math.round(doneAll / Math.max(1, total) * 100) + '%' : '0%';
    var live = el('slTLive');
    live.className = 'sl-live' + (prog ? '' : ' off');
    live.innerHTML = '<i></i> ' + (prog ? 'مباشر' : (g ? 'في انتظار التلميذ' : 'غير متصل'));
    el('slTWho').textContent = (prog && G.who) ? G.who : 'متابعة الطالب';

    var box = el('slTLadder');
    if (!g) { box.innerHTML = '<div class="sl-rung waiting"><span class="sl-rnum">؟</span><span class="sl-rtext">ابدأ اللعبة لتظهر آيات السورة هنا</span></div>'; updateTTimer(); return; }
    var placedHere = prog ? Math.min(prog.placed, part.verses.length) : 0;
    var html = '', i;
    for (i = 0; i < part.verses.length; i++) {
      var done = i < placedHere;
      html += '<div class="sl-rung ' + (done ? 'done' : 'waiting') + (done && i === placedHere - 1 ? ' pop' : '') + '">' +
        '<span class="sl-rnum">' + D(i + 1) + '</span>' +
        (done
          ? '<span class="sl-rtext ' + lenClass(part.verses[i].text) + '">' + esc(part.verses[i].text) + '</span>'
          : '<span class="sl-rtext">مستني…</span>') +
        '</div>';
    }
    box.innerHTML = html;
    if (!keepScroll) box.parentNode.scrollTop = 0;
    updateTTimer();
  }

  function updateTTimer() {
    if (!el('slTTimer')) return;
    var g = G.game, prog = G.prog;
    if (!g) { el('slTTimer').textContent = '⏱ ' + mmss(0); return; }
    var secs = 0;
    if (prog) {
      secs = prog.elapsed || 0;
      if (!G.done && prog.at) secs += (Date.now() - prog.at) / 1000;
    }
    el('slTTimer').textContent = '⏱ ' + mmss(secs);
    el('slTTime').textContent = mmss(secs);
  }
  setInterval(function () { if (el('slTOvl') && el('slTOvl').classList.contains('on')) updateTTimer(); }, 500);

  /* ================= شاشة التلميذ ================= */
  function ensureStudent() {
    if (el('slSOvl')) return;
    var wrap = document.createElement('div');
    wrap.className = 'sl-ovl';
    wrap.id = 'slSOvl';
    wrap.innerHTML =
      '<div class="sl-sheet">' +
        '<div class="sl-bar">' +
          '<div class="sl-title"><span class="ico">🪜</span> سلم الآيات</div>' +
          '<span class="sl-part hidden" id="slSPart"></span>' +
          '<div class="sl-sub" id="slSSub"></div>' +
          '<span class="grow"></span>' +
          '<span class="sl-timer" id="slSTimer">⏱ ٠٠:٠٠</span>' +
          '<button class="btn sm sl-x" id="slSClose" type="button">✖<span class="sl-x-t"> إغلاق</span></button>' +
        '</div>' +
        '<div class="sl-body" id="slSBody"></div>' +
      '</div>';
    document.body.appendChild(wrap);

    var win = document.createElement('div');
    win.className = 'sl-win';
    win.id = 'slSWin';
    win.innerHTML =
      '<canvas id="slSFw"></canvas>' +
      '<div class="sl-win-card">' +
        '<div class="sl-win-t">أحسنت!</div>' +
        '<div class="sl-win-s" id="slSWinSub"></div>' +
        '<div class="sl-win-m" id="slSWinMeta"></div>' +
        '<button class="btn primary" id="slSAgain" type="button">↺ إعادة اللعبة</button>' +
      '</div>';
    document.body.appendChild(win);

    el('slSClose').addEventListener('click', function () { el('slSOvl').classList.remove('on'); });
    el('slSAgain').addEventListener('click', function () {
      P.part = 0; P.placed = 0; P.used = []; P.placedAll = 0; P.mistakes = 0;
      P.done = false; P.trans = false; P.t0 = nowSec(); P.elapsed = 0;
      P.deck = C.deckOf(P.game.parts[0], P.used);
      el('slSWin').classList.remove('on');
      pubProg({ reset: true, done: false });
      renderStudent();
      startStudentTimer();
    });
    el('slSBody').addEventListener('click', function (e) {
      var card = e.target.closest ? e.target.closest('.sl-card') : null;
      if (!card) return;
      tapCard(+card.getAttribute('data-v'), card);
    });
  }

  function startStudentTimer() {
    stopStudentTimer();
    P.tick = setInterval(function () {
      if (P.done) return;
      P.elapsed = Math.floor(nowSec() - P.t0);
      if (el('slSTimer')) el('slSTimer').textContent = '⏱ ' + mmss(P.elapsed);
    }, 500);
  }
  function stopStudentTimer() { if (P.tick) { clearInterval(P.tick); P.tick = null; } }

  function partBadge(partIdx) {
    var b = el('slSPart');
    if (!b) return;
    if (P.game && P.game.parts.length > 1) {
      b.classList.remove('hidden');
      b.textContent = 'الجزء ' + D(partIdx + 1) + ' من ' + D(P.game.parts.length);
    } else b.classList.add('hidden');
  }

  function renderStudent(newRung) {
    if (!el('slSBody')) return;
    var g = P.game;
    if (!g) {
      el('slSSub').textContent = '';
      partBadge(0);
      el('slSBody').innerHTML = '<div class="sl-wait"><div class="big">🪜</div><b>المعلمة لم تبدأ اللعبة بعد</b>' +
        '<div class="sl-src">لما تبدأ، هتلاقي آيات السورة مبعثرة هنا — دوس على الآية اللي تيجي الأول.</div></div>';
      return;
    }
    var part = g.parts[P.part];
    var html = '', i;
    el('slSSub').textContent = 'سورة ' + g.name + ' · ' + D(g.total) + ' آية';
    el('slSTimer').textContent = '⏱ ' + mmss(P.elapsed);
    partBadge(P.part);

    if (P.trans) {
      var nextIdx = P.part + 1;
      html += '<div class="sl-partdone">' +
        '<div class="sl-pd-ico">✓</div>' +
        '<div class="sl-pd-t">خلصت الجزء ' + D(P.part + 1) + ' من ' + D(g.parts.length) + '</div>' +
        '<div class="sl-pd-s">الجزء ' + D(nextIdx + 1) + ' جاي… استعد</div>' +
        '<div class="sl-pd-dots"><i></i><i></i><i></i></div>' +
        '</div>';
      el('slSBody').innerHTML = html;
      return;
    }

    html += '<div class="sl-hintbar">👆 دوس على الآية اللي تيجي الأول</div>';
    html += '<div class="sl-ladder">';
    for (i = 0; i < part.verses.length; i++) {
      if (i < P.placed) {
        html += '<div class="sl-rung done' + (i === newRung ? ' pop' : '') + '"><span class="sl-rnum">' + D(i + 1) + '</span>' +
          '<span class="sl-rtext ' + lenClass(part.verses[i].text) + '">' + esc(part.verses[i].text) + '</span></div>';
      } else {
        html += '<div class="sl-rung"><span class="sl-rnum">' + D(i + 1) + '</span></div>';
      }
    }
    html += '</div>';
    html += '<div class="sl-sep"><span>الكروت المبعثرة</span></div>';
    html += '<div class="sl-deck">';
    for (i = 0; i < P.deck.length; i++) {
      var vi = P.deck[i], v = part.verses[vi];
      html += '<button class="sl-card" type="button" data-v="' + vi + '"><span class="sl-ctext ' + lenClass(v.text) + '">' + esc(v.text) + '</span></button>';
    }
    html += '</div>';
    html += '<div class="sl-foot">أكاديمية أمل — المعلمة أمال محمد</div>';
    el('slSBody').innerHTML = html;
    var lad = el('slSBody').querySelector('.sl-ladder');
    if (lad && newRung >= 0 && lad.children[newRung] && lad.children[newRung].scrollIntoView) {
      try { lad.children[newRung].scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }
  }

  function tapCard(vi, cardEl) {
    if (!P.game || P.done || P.trans) return;
    if (!isFinite(vi)) return;
    primeWin();
    var part = P.game.parts[P.part];
    if (C.isCorrect(part, vi, P.placed)) {
      P.placed++;
      P.placedAll++;
      P.used.push(vi);
      var idx = P.deck.indexOf(vi);
      if (idx >= 0) P.deck.splice(idx, 1);
      try { if (window.sfxPlay) window.sfxPlay('pop'); else beep(780, 0.1); } catch (e) {}
      if (cardEl) cardEl.classList.add('sl-fly');
      var placedRung = P.placed - 1;
      P.elapsed = Math.floor(nowSec() - P.t0);
      var partDone = P.placed >= part.verses.length;
      var lastPart = P.part >= P.game.parts.length - 1;
      if (partDone && !lastPart) {
        P.trans = true;
        setTimeout(function () { renderStudent(placedRung); }, 130);
        pubProg({ trans: true });
        setTimeout(function () { nextPart(); }, 1700);
        return;
      }
      if (partDone && lastPart) {
        P.done = true;
        stopStudentTimer();
        setTimeout(function () { celebrate(); }, 240);
      }
      setTimeout(function () { renderStudent(placedRung); }, 130);
      pubProg({ done: P.done });
    } else {
      P.mistakes++;
      if (cardEl) {
        cardEl.classList.add('sl-no');
        setTimeout(function () { if (cardEl) cardEl.classList.remove('sl-no'); }, 430);
      }
      try { if (window.sfxPlay) window.sfxPlay('tick'); } catch (e) {}
      pubProg();
    }
  }

  function nextPart() {
    if (!P.game) return;
    P.part++;
    if (P.part >= P.game.parts.length) { P.part = P.game.parts.length - 1; return; }
    P.placed = 0; P.used = []; P.trans = false;
    P.deck = C.deckOf(P.game.parts[P.part], P.used);
    renderStudent(-1);
    if (el('slSBody')) el('slSBody').scrollTop = 0;
    try { if (window.sfxPlay) window.sfxPlay('pop'); } catch (e) {}
    pubProg({ trans: false });
  }

  function celebrate() {
    var win = el('slSWin');
    if (!win) return;
    el('slSWinSub').textContent = 'سورة ' + P.game.name + ' كاملة ومرتبة';
    el('slSWinMeta').textContent = 'الوقت ' + mmss(P.elapsed) + ' · محاولات غير موفقة ' + D(P.mistakes);
    win.classList.add('on');
    playWin();
    try { confetti(70); } catch (e) {}
    fireworks(el('slSFw'));
  }

  function fireworks(cv) {
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var w = cv.width = cv.offsetWidth || 360;
    var h = cv.height = cv.offsetHeight || 640;
    var parts = [], stopAt = Date.now() + 5200;
    function burst() {
      var x = w * (0.15 + Math.random() * 0.7), y = h * (0.12 + Math.random() * 0.45);
      var hue = [42, 150, 200, 330, 15][Math.floor(Math.random() * 5)];
      for (var i = 0; i < 30; i++) {
        var a = Math.random() * Math.PI * 2, sp = 1.2 + Math.random() * 3.4;
        parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, hue: hue });
      }
    }
    var iv = setInterval(function () { if (Date.now() < stopAt) burst(); else clearInterval(iv); }, 420);
    burst();
    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.vx *= 0.99; p.vy *= 0.99; p.life -= 0.013;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.fillStyle = 'hsla(' + p.hue + ',92%,58%,' + p.life + ')';
        ctx.arc(p.x, p.y, 3, 0, 6.283);
        ctx.fill();
      }
      if (parts.length || Date.now() < stopAt) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(frame);
  }

  /* ================= الأزرار الكبيرة ================= */
  function injectTeacherBtn() {
    var bar = document.querySelector('.topbar .inner');
    if (!bar || bar.querySelector('#salamBtn')) return;
    var b = document.createElement('button');
    b.id = 'salamBtn';
    b.type = 'button';
    b.className = 'salam-cta';
    b.innerHTML = '<span class="ico">🪜</span> سلم الآيات';
    b.title = 'لعبة ترتيب آيات السورة';
    b.addEventListener('click', openTeacher);
    var brand = bar.querySelector('.brand');
    if (brand && brand.nextSibling) bar.insertBefore(b, brand.nextSibling);
    else bar.insertBefore(b, bar.firstChild);
  }
  function injectStudentBtn() {
    var head = document.querySelector('.student .stu-head');
    if (!head || document.querySelector('#salamStuBtn')) return;
    var b = document.createElement('button');
    b.id = 'salamStuBtn';
    b.type = 'button';
    b.className = 'salam-stu-cta';
    b.innerHTML = '<span class="ico">🪜</span><span>سلم الآيات<small>رتّب آيات السورة</small></span>';
    b.addEventListener('click', function () {
      ensureStudent();
      el('slSOvl').classList.add('on');
      renderStudent();
      primeWin();
      if (!P.game && SROOM && SROOM.connected) SROOM.publish(SROOM.topic + 'salam-ask', { name: storedName(), ts: Date.now() });
    });
    head.parentNode.insertBefore(b, head.nextSibling);
  }

  function patchRenders() {
    if (window.renderTeacher && !window.renderTeacher.__salam) {
      var rt = window.renderTeacher;
      window.renderTeacher = function (root) { rt(root); injectTeacherBtn(); };
      window.renderTeacher.__salam = 1;
    }
    if (window.renderStudent && !window.renderStudent.__salam) {
      var rs = window.renderStudent;
      window.renderStudent = function (root, code) { rs(root, code); injectStudentBtn(); };
      window.renderStudent.__salam = 1;
    }
  }

  patchRoom();
  patchRenders();

  window.openSalam = openTeacher;
  window.SalamGame = {
    cfg: CFG,
    log: function () { return LOG.slice(); },
    teacherOpen: openTeacher,
    studentOpen: function () { ensureStudent(); el('slSOvl').classList.add('on'); renderStudent(); },
    start: function (sn) { if (sn) G.surah = +sn; startGame(); },
    state: function () {
      return {
        teacher: { game: G.game, prog: G.prog, who: G.who, done: G.done },
        student: { game: P.game, part: P.part, placed: P.placed, placedAll: P.placedAll, mistakes: P.mistakes, done: P.done, trans: P.trans }
      };
    }
  };
})();
