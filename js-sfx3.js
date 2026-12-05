/* sfx.js — plays real mp3 files (applause, bravo, hehe, wrong) with mobile unlock */
(function () {
  var DATA = window.SFX_DATA || {};
  var players = {};
  var primed = false;
  var VOL = { applause: 0.95, bravo: 1.0, giggle: 0.9, hehe: 0.85, pop: 0.8, wrong: 0.8, tick: 0.55, chime: 0.9 };

  function make(name) {
    var b64 = DATA[name];
    if (!b64) return null;
    try {
      var bin = atob(b64), len = bin.length, buf = new Uint8Array(len);
      for (var i = 0; i < len; i++) buf[i] = bin.charCodeAt(i);
      var url = URL.createObjectURL(new Blob([buf], { type: 'audio/mpeg' }));
      var a = new Audio();
      a.preload = 'auto';
      a.src = url;
      a.volume = VOL[name] != null ? VOL[name] : 1;
      a.load();
      return a;
    } catch (e) { return null; }
  }
  function get(name) {
    if (!(name in players)) players[name] = make(name);
    return players[name];
  }
  function muteCheck() {
    try { return !(typeof SOUND !== 'undefined' && SOUND === false); } catch (e) { return true; }
  }
  function prime() {
    if (primed) return;
    primed = true;
    Object.keys(DATA).forEach(function (n) {
      var a = get(n); if (!a) return;
      try {
        var v = a.volume;
        a.volume = 0.001;
        var p = a.play();
        if (p && p.then) {
          p.then(function () { a.pause(); a.currentTime = 0; a.volume = v; })
           .catch(function () { a.volume = v; });
        } else { a.pause(); a.currentTime = 0; a.volume = v; }
      } catch (e) {}
    });
  }
  ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown', 'click'].forEach(function (ev) {
    document.addEventListener(ev, prime, { once: true, capture: true, passive: true });
  });

  function play(name) {
    if (!muteCheck()) return false;
    var a = get(name); if (!a) return false;
    try {
      a.pause(); a.currentTime = 0;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
      return true;
    } catch (e) { return false; }
  }
  window.sfxPlay = play;
  window.sfxCorrect = function () {
    play('pop');
    setTimeout(function () { play('applause'); }, 90);
    setTimeout(function () { play('bravo'); }, 620);
    setTimeout(function () { play('giggle'); }, 1950);
  };
  window.sfxCelebrate = function () {
    play('applause');
    setTimeout(function () { play('bravo'); }, 500);
    setTimeout(function () { play('hehe'); }, 1800);
  };
  window.sfxWrong = function () { play('wrong'); };
  window.sfxTick = function () { play('tick'); };
  window.sfxChime = function () { play('chime'); };
  window.sfxPrime = prime;
  window.sfxState = function () {
    var out = {};
    Object.keys(DATA).forEach(function (n) {
      var a = get(n);
      out[n] = a ? { paused: a.paused, t: Math.round(a.currentTime * 100) / 100, dur: isFinite(a.duration) ? Math.round(a.duration * 100) / 100 : null, err: a.error ? a.error.code : null } : null;
    });
    return out;
  };
})();
