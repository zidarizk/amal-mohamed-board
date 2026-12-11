/* js-noemoji-v1.js — يشيل الإيموجي من السبورة كلها (أزرار، عناوين، تغذية راجعة، رسائل)،
   لأنها بتظهر مربعات فاضية على بعض الموبايلات. بيشيل رموز الإيموجي بس،
   ويسيب العلامات العادية زي ✓ ✕ ◀ ▶ − + ▾ */
(function () {
  'use strict';
  var RE_G = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{2300}-\u{23FF}\u{FE0F}\u{200D}\u{2728}\u{270D}\u{2705}\u{274C}\u{274E}\u{2753}-\u{2757}\u{2795}\u{2796}\u{27A1}\u{21BA}\u{2B05}-\u{2B07}\u{2B50}\u{2714}\u{2716}]/gu;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, PRE: 1 };

  function stripNode(n) {
    var v = n.nodeValue;
    var out = v.replace(RE_G, '').replace(/[ \t]{2,}/g, ' ').replace(/^[ \t]+|[ \t]+$/g, '');
    if (out !== v) n.nodeValue = out;
  }

  function clean(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || SKIP[p.nodeName]) return NodeFilter.FILTER_REJECT;
        RE_G.lastIndex = 0;
        return RE_G.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    }, false);
    var list = [], n;
    while ((n = walker.nextNode())) list.push(n);
    for (var i = 0; i < list.length; i++) stripNode(list[i]);
    var subs = root.querySelectorAll ? root.querySelectorAll('.ico, .em') : [];
    for (var j = 0; j < subs.length; j++) {
      if (!subs[j].textContent.replace(/\s/g, '')) subs[j].style.display = 'none';
    }
  }

  function run() { try { clean(document.body); } catch (e) {} }
  var t = null;
  function soon() { if (t) return; t = setTimeout(function () { t = null; run(); }, 100); }
  document.addEventListener('DOMContentLoaded', function () {
    run();
    try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  });
  setTimeout(run, 500); setTimeout(run, 1500); setTimeout(run, 3500);
})();
