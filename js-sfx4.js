/* js-sfx4.js — محرّك الأصوات (Web Audio) — بديل js-sfx3.js
   ليه؟ iOS/Safari بيمنع تشغيل <audio> من غير لمسة، وكمان تشغيل أكتر من ملف ورا بعض
   بيفشل أحيانًا. هنا بنحوّل كل الأصوات لـ AudioBuffer ونشغّلها من AudioContext،
   والـ AudioContext بيتفتح ويتعمله resume مع أول لمسة على الشاشة (unlock).
   الأصوات: تصفيق + هتاف أطفال (ملف mp3) للإجابة الصح، وصوت مختلف للإجابة الغلط. */
(function () {
  'use strict';
  var DATA = window.SFX_DATA || {};
  /* مسار الملف من مكان سكربت الصوت نفسه، عشان يشتغل من index.html ومن t/ */
  var SFX_BASE = (function () {
    try {
      var src = (document.currentScript && document.currentScript.src) || '';
      if (!src) { var all = document.querySelectorAll('script[src*="js-sfx4"]'); if (all.length) src = all[all.length - 1].src; }
      return src ? src.replace(/[^\/]*$/, '') : (location.href.replace(/[^\/]*$/, ''));
    } catch (e) { return ''; }
  })();
  var CHEER_URL = SFX_BASE + 'amal-celebrate-2-hype-kids-fw-56b17433.mp3';
  var VOL = { applause: 0.9, pop: 0.8, pop2: 0.8, wrong: 0.85, tick: 0.5, chime: 0.85, rocket: 0.75, burst2: 0.8, cheer: 1.0 };
  var ctx = null, master = null;
  var bufs = {};          /* name -> AudioBuffer */
  var cheerBuf = null;
  var loading = {}, decoded = false;
  var unlocked = false, unlockTries = 0;
  var fallback = {};      /* HTMLAudioElement احتياطي */

  function muteCheck() {
    try { return !(typeof SOUND !== 'undefined' && SOUND === false); } catch (e) { return true; }
  }
  function AC() {
    if (ctx) return ctx;
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
      master = ctx.createGain();
      master.gain.value = 1;
      master.connect(ctx.destination);
    } catch (e) { ctx = null; }
    return ctx;
  }
  function b64bytes(b64) {
    var bin = atob(b64), n = bin.length, out = new Uint8Array(n);
    for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
    return out.buffer;
  }
  function decodeOne(name) {
    if (bufs[name] || loading[name] || !DATA[name]) return;
    var c = AC(); if (!c) return;
    loading[name] = 1;
    var p;
    try { p = c.decodeAudioData(b64bytes(DATA[name])); } catch (e) { loading[name] = 0; return; }
    if (p && p.then) p.then(function (b) { bufs[name] = b; }).catch(function () { loading[name] = 0; });
    else c.decodeAudioData(b64bytes(DATA[name]), function (b) { bufs[name] = b; }, function () { loading[name] = 0; });
  }
  function decodeAll() {
    if (decoded) return; decoded = true;
    Object.keys(DATA).forEach(decodeOne);
    loadCheer();
  }
  function loadCheer() {
    if (cheerBuf || loading.cheer) return;
    loading.cheer = 1;
    try {
      fetch(CHEER_URL, { cache: 'force-cache' })
        .then(function (r) { return r.arrayBuffer(); })
        .then(function (ab) {
          var c = AC(); if (!c) return;
          var p = c.decodeAudioData(ab);
          if (p && p.then) p.then(function (b) { cheerBuf = b; }).catch(function () {});
          else c.decodeAudioData(ab, function (b) { cheerBuf = b; });
        })
        .catch(function () {});
    } catch (e) {}
  }
  /* فتح الصوت مع أول لمسة — ده اللي بيحل مشكلة iOS */
  function unlock() {
    if (unlocked) return;
    var c = AC();
    if (!c) { unlocked = true; return; }
    var go = function () {
      try {
        var b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * 0.04)), c.sampleRate);
        var s = c.createBufferSource(); s.buffer = b; s.connect(master); s.start(0);
      } catch (e) {}
      unlocked = true;
      decodeAll();
    };
    if (c.state === 'suspended' && c.resume) {
      var pr = c.resume();
      if (pr && pr.then) pr.then(go).catch(function () { go(); });
      else go();
    } else go();
  }
  ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown', 'click'].forEach(function (ev) {
    document.addEventListener(ev, unlock, { capture: true, passive: true });
  });
  /* لو المتصفح سمح بالتشغيل من غير لمسة، بنجهّز الأصوات على طول */
  setTimeout(function () { var c = AC(); if (c && c.state === 'running') unlock(); }, 600);

  function htmlAudio(name) {
    if (!DATA[name]) return null;
    if (fallback[name]) return fallback[name];
    try {
      var url = URL.createObjectURL(new Blob([b64bytes(DATA[name])], { type: 'audio/mpeg' }));
      var a = new Audio(); a.preload = 'auto'; a.src = url;
      a.volume = VOL[name] != null ? VOL[name] : 1;
      fallback[name] = a;
      return a;
    } catch (e) { return null; }
  }
  function play(name, delay, vol) {
    if (!muteCheck()) return false;
    var c = AC();
    var when = (delay || 0);
    if (c && c.state !== 'running') { try { c.resume(); } catch (e) {} }
    if (c && bufs[name]) {
      try {
        var s = c.createBufferSource();
        var g = c.createGain();
        var v = (vol != null ? vol : (VOL[name] != null ? VOL[name] : 1));
        g.gain.value = v;
        s.buffer = bufs[name];
        s.connect(g); g.connect(master);
        s.start(c.currentTime + when);
        return true;
      } catch (e) {}
    }
    if (c && !bufs[name] && DATA[name] && !loading[name]) decodeOne(name);
    if (!c) { /* مفيش Web Audio خالص */
      var a = htmlAudio(name);
      if (!a) return false;
      try { a.currentTime = 0; a.play().catch(function () {}); return true; } catch (e) { return false; }
    }
    return false;
  }
  function playCheer(delay) {
    if (!muteCheck()) return;
    var c = AC();
    if (c && cheerBuf) {
      try {
        var s = c.createBufferSource(), g = c.createGain();
        g.gain.value = VOL.cheer;
        s.buffer = cheerBuf; s.connect(g); g.connect(master);
        s.start(c.currentTime + (delay || 0));
        return;
      } catch (e) {}
    }
    if (!cheerBuf) {
      loadCheer();
      /* احتياطي: نشغّل الملف مباشرة لو الـ decode لسه ما خلصش */
      try {
        if (!window.__cheerAudio) {
          var a = new Audio(CHEER_URL); a.preload = 'auto'; window.__cheerAudio = a;
        }
        var el = window.__cheerAudio;
        el.volume = VOL.cheer;
        el.currentTime = 0;
        el.play().catch(function () {});
      } catch (e) {}
    }
  }

  function setApi() {
    window.sfxPlay = function (name, delay, vol) { return play(name, delay, vol); };
    window.sfxCheer = function (delay) { playCheer(delay); };
    /* الإجابة الصح: تصفيق + هتاف أطفال + فرقعة */
    window.sfxCorrect = function () {
      play('pop');
      play('applause', 0.05);
      playCheer(0.15);
      play('pop2', 0.9);
    };
    window.sfxCelebrate = function () {
      playCheer(0);
      play('applause', 0.25);
      play('rocket', 0.1);
      play('burst2', 1.2);
    };
    /* الإجابة الغلط: صوت مختلف تمامًا (نغمة هابطة + طنين) */
    window.sfxWrong = function () {
      play('wrong');
    };
    window.sfxTick = function () { play('tick'); };
    window.sfxChime = function () { play('chime'); };
    window.sfxPrime = unlock;
    /* مقياس صوت للتشخيص: بيرجّع أعلى مستوى (RMS) خلال المدة المطلوبة */
    window.sfxMeter = function (ms) {
      var c = AC(); if (!c) return Promise.resolve({ peak: 0, ctx: null });
      return new Promise(function (res) {
        try {
          var an = c.createAnalyser();
          an.fftSize = 2048;
          master.connect(an);
          var buf = new Float32Array(an.fftSize), peak = 0;
          var t0 = Date.now();
          var iv = setInterval(function () {
            an.getFloatTimeDomainData(buf);
            var sum = 0;
            for (var i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
            var rms = Math.sqrt(sum / buf.length);
            if (rms > peak) peak = rms;
            if (Date.now() - t0 > (ms || 1200)) {
              clearInterval(iv);
              try { master.disconnect(an); } catch (e) {}
              res({ peak: Math.round(peak * 1000) / 1000, ctx: c.state });
            }
          }, 40);
        } catch (e) { res({ peak: 0, ctx: c.state }); }
      });
    };
    window.sfxState = function () {
      var out = { unlocked: unlocked, ctx: ctx ? ctx.state : null, cheer: !!cheerBuf };
      Object.keys(DATA).forEach(function (n) { out[n] = !!bufs[n]; });
      return out;
    };
  }
  setApi();
  /* audio-data6.js بيعيد تعريف sfxCorrect عند load — بنعيد تعريفه بعده */
  window.addEventListener('load', setApi);
  setTimeout(setApi, 0);
})();
