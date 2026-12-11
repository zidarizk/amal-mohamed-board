/* js-celebrate-v1.js — احتفال بصري لما الطالب يجاوب صح: كونفيتي + نجوم + بالونات + كلمة تشجيع.
   - بيتنادى من js-quiz-fx.js على الإجابة الصح، فبيشتغل في كل الأقسام اللي فيها أسئلة.
   - ما بيعطّلش أي زرار (pointer-events:none)، وبينضف نفسه بعد ثانيتين ونص.
   - من غير أي موسيقى: الصوت بيفضل صوت الأطفال اللي في js-sfx4.js. */
(function () {
  'use strict';
  var WORDS = ['أحسنت!', 'برافو!', 'ما شاء الله!', 'ممتاز!', 'رائع!'];
  var COLORS = ['#2fb59a', '#f6cf6b', '#e3a92c', '#ef6f6c', '#6cc5f0', '#9b7ede', '#4ecb71', '#ff9f43'];
  var canvas = null, ctx = null, raf = null, stopAt = 0, parts = [], W = 0, H = 0, dpr = 1;
  var wordEl = null, wordTimer = null, killTimer = null;

  function css() {
    if (document.getElementById('celStyle')) return;
    var s = document.createElement('style');
    s.id = 'celStyle';
    s.textContent = ''
      + '#celCv{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9997}'
      + '#celWord{position:fixed;left:50%;top:24%;transform:translate(-50%,-50%) scale(.4);z-index:9997;'
      + 'pointer-events:none;font-family:inherit;font-weight:900;font-size:clamp(30px,9vw,56px);color:#fff;'
      + 'padding:10px 26px;border-radius:999px;background:linear-gradient(135deg,#2fb59a,#14806a);'
      + 'box-shadow:0 16px 40px rgba(15,93,79,.35);opacity:0;white-space:nowrap}'
      + '#celWord.on{animation:celPop 2.4s cubic-bezier(.2,1.4,.3,1) both}'
      + '@keyframes celPop{0%{opacity:0;transform:translate(-50%,-50%) scale(.3) rotate(-8deg)}'
      + '14%{opacity:1;transform:translate(-50%,-50%) scale(1.08) rotate(2deg)}'
      + '22%{transform:translate(-50%,-50%) scale(1) rotate(0)}'
      + '78%{opacity:1;transform:translate(-50%,-50%) scale(1)}'
      + '100%{opacity:0;transform:translate(-50%,-58%) scale(.92)}}';
    document.head.appendChild(s);
  }

  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function star(cx, cy, r, rot) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = (i % 2 ? r * 0.45 : r);
      var a = rot + i * Math.PI / 5 - Math.PI / 2;
      var x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
  }

  function makeParts() {
    parts = [];
    var n = 78, i;
    /* كونفيتي */
    for (i = 0; i < n; i++) {
      parts.push({
        t: 'c', x: W * (0.15 + Math.random() * 0.7), y: H * (0.28 + Math.random() * 0.12),
        vx: (Math.random() - 0.5) * 6.2, vy: -4.5 - Math.random() * 6.5,
        w: 7 + Math.random() * 7, h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35,
        col: COLORS[(Math.random() * COLORS.length) | 0], g: 0.24
      });
    }
    /* نجوم */
    for (i = 0; i < 16; i++) {
      parts.push({
        t: 's', x: W * (0.08 + Math.random() * 0.84), y: H * (0.2 + Math.random() * 0.3),
        vx: (Math.random() - 0.5) * 3.4, vy: -2 - Math.random() * 3,
        r: 7 + Math.random() * 9, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.18,
        col: Math.random() < 0.5 ? '#f6cf6b' : '#ffe9a8', g: 0.1
      });
    }
    /* بالونات */
    for (i = 0; i < 9; i++) {
      parts.push({
        t: 'b', x: W * (0.08 + Math.random() * 0.84), y: H * (0.75 + Math.random() * 0.25),
        vx: (Math.random() - 0.5) * 1.1, vy: -(2.2 + Math.random() * 2.4),
        rx: 16 + Math.random() * 8, ry: 20 + Math.random() * 10,
        col: COLORS[(Math.random() * COLORS.length) | 0], sway: Math.random() * 6.28, g: 0
      });
    }
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.x += p.vx; p.y += p.vy; p.vy += p.g;
      if (p.t === 'c') {
        p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.col; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      } else if (p.t === 's') {
        p.rot += p.vr;
        ctx.fillStyle = p.col; star(p.x, p.y, p.r, p.rot);
      } else {
        p.sway += 0.06;
        var bx = p.x + Math.sin(p.sway) * 10;
        ctx.strokeStyle = 'rgba(120,120,120,.45)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(bx, p.y + p.ry); ctx.lineTo(bx + Math.sin(p.sway) * 4, p.y + p.ry + 26); ctx.stroke();
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.ellipse(bx, p.y, p.rx, p.ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.45)';
        ctx.beginPath(); ctx.ellipse(bx - p.rx * 0.32, p.y - p.ry * 0.35, p.rx * 0.28, p.ry * 0.24, -0.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (now < stopAt) raf = requestAnimationFrame(draw); else cleanup();
  }

  function cleanup() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    canvas = null; ctx = null; parts = [];
  }

  function celebrate(opts) {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        showWord(opts); return;
      }
      css();
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'celCv';
        document.body.appendChild(canvas);
        ctx = canvas.getContext('2d');
      }
      size();
      makeParts();
      stopAt = (window.performance ? performance.now() : Date.now()) + 2400;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
      clearTimeout(killTimer);
      killTimer = setTimeout(cleanup, 3000);
      showWord(opts);
    } catch (e) {}
  }

  function showWord(opts) {
    css();
    if (!wordEl) {
      wordEl = document.createElement('div');
      wordEl.id = 'celWord';
      document.body.appendChild(wordEl);
    }
    var w = (opts && opts.word) || WORDS[(Math.random() * WORDS.length) | 0];
    wordEl.textContent = w;
    wordEl.classList.remove('on');
    void wordEl.offsetWidth;
    wordEl.classList.add('on');
    clearTimeout(wordTimer);
    wordTimer = setTimeout(function () { if (wordEl) wordEl.classList.remove('on'); }, 2500);
  }

  window.celebrate = celebrate;
  window.addEventListener('resize', function () { if (canvas) size(); });
})();
