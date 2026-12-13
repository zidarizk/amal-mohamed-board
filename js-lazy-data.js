/* js-lazy-data.js — تحميل نصوص القرآن (surahs-p1..p11) عند الحاجة بس
   صفحة التلميذ مش محتاجة ٢.٤ ميجا نصوص قرآن عند الفتح؛ بتتحمّل لما يفتح «سلم الآيات». */
(function () {
  'use strict';
  var FILES = ['surahs-p1.js','surahs-p2.js','surahs-p3.js','surahs-p4.js','surahs-p5.js','surahs-p6.js',
               'surahs-p7.js','surahs-p8.js','surahs-p9.js','surahs-p10.js','surahs-p11.js'];
  var BASE = (function () {
    try {
      var s = (document.currentScript && document.currentScript.src) || '';
      if (!s) { var all = document.querySelectorAll('script[src*="js-lazy-data"]'); if (all.length) s = all[all.length - 1].src; }
      return s ? s.replace(/[^\/]*$/, '') : location.href.replace(/[^\/]*$/, '');
    } catch (e) { return ''; }
  })();
  var loaded = false, loading = false, cbs = [];
  /* مؤشر تحميل واضح لما «سلم الآيات» يتفتح لأول مرة */
  var ovl = null;
  function injectCss() {
    if (document.getElementById('salamLoaderCss')) return;
    var st = document.createElement('style'); st.id = 'salamLoaderCss';
    st.textContent = '#salamLoader{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;'
      + 'background:rgba(18,40,34,.45);padding:16px}'
      + '#salamLoader .sl-box{background:#fff;border-radius:20px;padding:20px 24px;text-align:center;font-family:inherit;'
      + 'box-shadow:0 14px 44px rgba(0,0,0,.2);max-width:280px}'
      + '#salamLoader .sl-spin{width:38px;height:38px;margin:0 auto 10px;border:4px solid #d7e9e2;border-top-color:#177e6c;'
      + 'border-radius:50%;animation:slspin .8s linear infinite}'
      + '@keyframes slspin{to{transform:rotate(360deg)}}'
      + '#salamLoader .sl-txt{font-weight:800;color:#1f3a35;font-size:16px}'
      + '#salamLoader .sl-sub{color:#5d7a72;font-size:12.5px;margin-top:4px}'
      + '@media (prefers-reduced-motion: reduce){#salamLoader .sl-spin{animation:none}}';
    document.head.appendChild(st);
  }
  function showLoader() {
    injectCss();
    if (ovl) return;
    ovl = document.createElement('div');
    ovl.id = 'salamLoader'; ovl.setAttribute('role', 'status'); ovl.setAttribute('aria-live', 'polite');
    ovl.innerHTML = '<div class="sl-box"><div class="sl-spin"></div><div class="sl-txt">بنجهّز سلم الآيات… لحظة</div>'
      + '<div class="sl-sub">بنحمّل السور أول مرة بس</div></div>';
    (document.body || document.documentElement).appendChild(ovl);
  }
  function hideLoader() { if (ovl && ovl.parentNode) ovl.parentNode.removeChild(ovl); ovl = null; }
  function flush() { hideLoader(); var c = cbs.slice(); cbs = []; for (var i = 0; i < c.length; i++) { try { c[i](); } catch (e) {} } }
  function load(cb) {
    if (typeof cb === 'function') cbs.push(cb);
    if (loaded) { flush(); return; }
    if (loading) return;
    loading = true;
    var i = 0;
    (function next() {
      if (i >= FILES.length) { loaded = true; loading = false; flush(); return; }
      var sc = document.createElement('script');
      sc.src = BASE + FILES[i++];
      sc.async = false;
      sc.onload = next; sc.onerror = next;
      document.head.appendChild(sc);
    })();
  }
  window.needSalamData = load;
  window.salamDataReady = function () { return loaded; };
  /* فتح «سلم الآيات» قبل ما البيانات تكون جاهزة: نحمّلها الأول وبعدين نفتح */
  window.addEventListener('click', function (e) {
    var t = e.target;
    var b = (t && t.closest) ? t.closest('#salamStuBtn,#salamBtn') : null;
    if (!b || loaded) return;
    e.preventDefault();
    e.stopPropagation();
    showLoader();
    load(function () {
      hideLoader();
      if (window.SalamGame && typeof window.SalamGame.studentOpen === 'function') { window.SalamGame.studentOpen(); return; }
      var fresh = (b.id && document.getElementById(b.id)) || b; fresh.click();
    });
  }, true);

  /* غلاف لفتح «سلم الآيات»: نحمّل البيانات الأول وبعدين نفتح */
  function wrapOpeners() {
    try {
      if (window.SalamGame && window.SalamGame.studentOpen && !window.SalamGame.__lazy) {
        var so = window.SalamGame.studentOpen;
        window.SalamGame.studentOpen = function () { var a = arguments, t = this; if (!loaded) showLoader(); load(function () { so.apply(t, a); }); };
        window.SalamGame.__lazy = 1;
      }
      if (window.openSalam && !window.openSalam.__lazy) {
        var op = window.openSalam;
        window.openSalam = function () { var a = arguments, t = this; if (!loaded) showLoader(); load(function () { op.apply(t, a); }); };
        window.openSalam.__lazy = 1;
      }
    } catch (e) {}
  }
  wrapOpeners();
  [400, 1200, 2500, 4000].forEach(function (t) { setTimeout(wrapOpeners, t); });
  document.addEventListener('DOMContentLoaded', wrapOpeners);
})();
