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
  function flush() { var c = cbs.slice(); cbs = []; for (var i = 0; i < c.length; i++) { try { c[i](); } catch (e) {} } }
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
    load(function () { b.click(); });
  }, true);

  /* غلاف لفتح «سلم الآيات»: نحمّل البيانات الأول وبعدين نفتح */
  function wrapOpeners() {
    try {
      if (window.SalamGame && window.SalamGame.studentOpen && !window.SalamGame.__lazy) {
        var so = window.SalamGame.studentOpen;
        window.SalamGame.studentOpen = function () { var a = arguments, t = this; load(function () { so.apply(t, a); }); };
        window.SalamGame.__lazy = 1;
      }
      if (window.openSalam && !window.openSalam.__lazy) {
        var op = window.openSalam;
        window.openSalam = function () { var a = arguments, t = this; load(function () { op.apply(t, a); }); };
        window.openSalam.__lazy = 1;
      }
    } catch (e) {}
  }
  wrapOpeners();
  [400, 1200, 2500, 4000].forEach(function (t) { setTimeout(wrapOpeners, t); });
  document.addEventListener('DOMContentLoaded', wrapOpeners);
})();
