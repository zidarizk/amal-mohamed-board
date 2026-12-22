/* theme-v1.js — يحطّ الهيدر الموحّد (لوجو + أكاديمية أمل + Hope Academy + سطر المعلمة)
   في صفحة التلميذ وصفحة المعلمة. مش بيلمس أي وظيفة. */
(function () {
  'use strict';
  function logo() { return window.AMAL_LOGO || 'logo.png'; }
  function brandHTML(extraCls) {
    return '<div class="amal-brand ' + (extraCls || '') + '">' +
      '<img src="' + logo() + '" alt="أكاديمية أمل">' +
      '<div class="amal-bt"><b>أكاديمية أمل</b>' +
      '<small class="en">Hope Academy</small>' +
      '<span class="sub">المعلمة أمال محمد · خادمة القرآن</span></div></div>';
  }

  /* المعلمة: نستبدل البلوك القديم في .topbar */
  function fixTeacher() {
    var b = document.querySelector('.topbar .brand');
    if (!b || b.getAttribute('data-amal') === '1') return;
    var wrap = document.createElement('div');
    wrap.innerHTML = brandHTML('brand');
    var n = wrap.firstChild;
    n.setAttribute('data-amal', '1');
    b.parentNode.replaceChild(n, b);
  }

  /* التلميذ: نعيد بناء .stu-head ونحافظ على زرار الصوت */
  function fixStudent() {
    var h = document.querySelector('.student .stu-head');
    if (!h || h.getAttribute('data-amal') === '1') return;
    var mute = h.querySelector('#sMute');
    h.innerHTML = brandHTML('amal-center') +
      '<div class="src">سبورة القرآن التفاعلية — أجب واكتب من جوالك</div>';
    if (mute) h.appendChild(mute);
    h.setAttribute('data-amal', '1');
  }

  function run() { try { fixTeacher(); fixStudent(); } catch (e) {} }
  run();
  document.addEventListener('DOMContentLoaded', run);
  [200, 600, 1200, 2400, 4000].forEach(function (t) { setTimeout(run, t); });
  try {
    new MutationObserver(function () { run(); }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
})();
