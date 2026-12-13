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
  document.addEventListener('click', function (e) {
    var t = e.target;
    var b = (t && t.closest) ? t.closest('#salamStuBtn,#salamBtn') : null;
    if (!b || loaded) return;
    e.preventDefault();
    e.stopPropagation();
    load(function () { b.click(); });
  }, true);
})();
