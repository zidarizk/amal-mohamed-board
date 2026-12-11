/* js-quiz-fx.js — علامة واضحة على الشاشة لما التلميذ يجاوب
   صح: دائرة خضرا كبيرة بعلامة ✓ بتزوم، ونجوم.
   غلط: علامة ✗ حمرا كبيرة + اهتزاز الشاشة + وميض أحمر خفيف.
   كلها pointer-events:none عشان ما تعطّلش أي زرار. */
(function () {
  'use strict';
  var CSS = ''
    + '#qfOv{position:fixed;inset:0;z-index:9999;pointer-events:none;display:none;'
    + 'align-items:center;justify-content:center;flex-direction:column;gap:10px;padding-top:16vh}'
    + '#qfOv.on{display:flex}'
    + '#qfMark{width:min(38vw,176px);height:min(38vw,176px);border-radius:50%;display:flex;align-items:center;'
    + 'justify-content:center;font-size:min(22vw,104px);font-weight:900;color:#fff;line-height:1;'
    + 'font-family:system-ui,"Segoe UI",sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.28)}'
    + '#qfMark.ok{background:radial-gradient(circle at 32% 28%,#5ee0b0,#12a37a 70%);'
    + 'animation:qfZoom .55s cubic-bezier(.2,1.5,.4,1) both}'
    + '#qfMark.no{background:radial-gradient(circle at 32% 28%,#ff8a7a,#d93b2b 70%);'
    + 'animation:qfShakeIn .55s cubic-bezier(.2,1.5,.4,1) both}'
    + '#qfTxt{font-family:inherit;font-weight:900;font-size:clamp(20px,6vw,34px);padding:6px 18px;border-radius:999px;'
    + 'background:rgba(255,255,255,.94);box-shadow:0 10px 26px rgba(0,0,0,.18)}'
    + '#qfTxt.ok{color:#0e8a66}#qfTxt.no{color:#c62828}'
    + '#qfOv.out{animation:qfFade .35s ease-in both}'
    + 'body.qf-shake{animation:qfBodyShake .45s ease-in-out both}'
    + '#qfFlash{position:fixed;inset:0;z-index:9998;pointer-events:none;display:none;'
    + 'background:radial-gradient(circle,rgba(220,50,40,.30),rgba(220,50,40,.06) 70%)}'
    + '#qfFlash.on{display:block;animation:qfFade .5s ease-out both}'
    + '@keyframes qfZoom{0%{transform:scale(.25);opacity:0}55%{transform:scale(1.18);opacity:1}'
    + '75%{transform:scale(.96)}100%{transform:scale(1);opacity:1}}'
    + '@keyframes qfShakeIn{0%{transform:scale(.3) rotate(-8deg);opacity:0}50%{transform:scale(1.12) rotate(4deg);opacity:1}'
    + '70%{transform:scale(.98) rotate(-2deg)}100%{transform:scale(1) rotate(0);opacity:1}}'
    + '@keyframes qfBodyShake{0%,100%{transform:translateX(0)}15%{transform:translateX(-9px)}'
    + '30%{transform:translateX(8px)}45%{transform:translateX(-6px)}60%{transform:translateX(5px)}'
    + '75%{transform:translateX(-3px)}}'
    + '@keyframes qfFade{0%{opacity:1}100%{opacity:0}}';

  function style() {
    if (document.getElementById('qfStyle')) return;
    var s = document.createElement('style');
    s.id = 'qfStyle'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function nodes() {
    style();
    var ov = document.getElementById('qfOv');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'qfOv';
      ov.innerHTML = '<div id="qfMark"></div><div id="qfTxt"></div>';
      document.body.appendChild(ov);
    }
    var fl = document.getElementById('qfFlash');
    if (!fl) {
      fl = document.createElement('div');
      fl.id = 'qfFlash';
      document.body.appendChild(fl);
    }
    return { ov: ov, fl: fl, mark: document.getElementById('qfMark'), txt: document.getElementById('qfTxt') };
  }
  var timer = null, ftimer = null;
  function hide(n) {
    n.ov.classList.remove('on'); n.ov.classList.remove('out');
    n.fl.classList.remove('on');
    document.body.classList.remove('qf-shake');
  }
  function fx(ok, label) {
    if (typeof SOUND !== 'undefined' && SOUND === false) return;
    var n = nodes();
    clearTimeout(timer); clearTimeout(ftimer);
    n.mark.className = ok ? 'ok' : 'no';
    n.mark.textContent = ok ? '✓' : '✕';
    var useCel = ok && typeof window.celebrate === 'function';
    n.txt.className = ok ? 'ok' : 'no';
    n.txt.textContent = useCel ? '' : (label || (ok ? 'أحسنت!' : 'حاول تاني'));
    n.txt.style.display = useCel ? 'none' : '';
    n.ov.classList.remove('out');
    n.ov.classList.add('on');
    /* إعادة تشغيل الأنيميشن */
    n.mark.style.animation = 'none';
    void n.mark.offsetWidth;
    n.mark.style.animation = '';
    if (ok) {
      if (useCel) { try { window.celebrate({ word: (label && label.length <= 16) ? label : '' }); } catch (e) {} }
    }
    if (!ok) {
      n.fl.classList.remove('on');
      void n.fl.offsetWidth;
      n.fl.classList.add('on');
      document.body.classList.remove('qf-shake');
      void document.body.offsetWidth;
      document.body.classList.add('qf-shake');
      try { if (navigator.vibrate) navigator.vibrate([70, 60, 90]); } catch (e) {}
    }
    timer = setTimeout(function () {
      n.ov.classList.add('out');
      ftimer = setTimeout(function () { hide(n); }, 380);
    }, ok ? 1150 : 1000);
  }
  window.quizFx = fx;
  window.quizFxCorrect = function (label) { fx(true, label); };
  window.quizFxWrong = function (label) { fx(false, label); };
})();
