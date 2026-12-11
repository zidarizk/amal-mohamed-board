/* js-noemoji-v1.js — يشيل الإيموجي من الأزرار والشرائط، لأنها بتظهر مربعات فاضية على بعض الموبايلات.
   بيشيل رموز الإيموجي بس، ويسيب العلامات العادية زي ✓ ✕ ◀ ▶ − + ▾ */
(function () {
  'use strict';
  var RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{2300}-\u{23FF}\u{FE0F}\u{200D}\u{2728}\u{270D}\u{2705}\u{274C}\u{274E}\u{2753}-\u{2757}\u{2795}\u{2796}\u{27A1}\u{2B05}-\u{2B07}\u{2B50}\u{2714}\u{2716}]/gu;
  var SEL = 'button, .sec-btn, .ico, .em, .qv-pill, .ar-cta, a.btn, .btn, .chip, .nav-btn';
  function clean(el) {
    if (!el || !el.querySelectorAll) return;
    var nodes = el.querySelectorAll(SEL);
    for (var i = 0; i < nodes.length; i++) strip(nodes[i]);
  }
  function strip(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
    var n, hits = [];
    while ((n = w.nextNode())) { if (RE.test(n.nodeValue)) hits.push(n); }
    for (var i = 0; i < hits.length; i++) {
      hits[i].nodeValue = hits[i].nodeValue.replace(RE, '').replace(/\s{2,}/g, ' ').replace(/^\s+|\s+$/g, '');
    }
    var subs = el.querySelectorAll('.ico, .em');
    for (var j = 0; j < subs.length; j++) {
      if (!subs[j].textContent.replace(/\s/g, '')) subs[j].style.display = 'none';
    }
  }
  function run() { try { clean(document.body); } catch (e) {} }
  var t = null;
  function soon() { if (t) return; t = setTimeout(function () { t = null; run(); }, 120); }
  document.addEventListener('DOMContentLoaded', function () {
    run();
    try {
      new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
  });
  setTimeout(run, 600); setTimeout(run, 1800); setTimeout(run, 4000);
})();
