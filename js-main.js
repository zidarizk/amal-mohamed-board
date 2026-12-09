/* ===== التوجيه ===== */
function renderLanding(root) {
  const code = new URLSearchParams(location.search).get('room') || '';
  root.innerHTML = `
  <div class="landing">
    <img class="logo" src="${window.AMAL_LOGO}" alt="شعار أكاديمية أمل">
    <div>
      <h1>أكاديمية أمل</h1>
      <div class="en">HOPE ACADEMY</div>
      <div style="font-size:clamp(13px,3.2vw,16px);font-weight:700;color:#6a817d;margin-top:2px">المعلمة أمال محمد · خادمة القرآن</div>
    </div>
    <p>سبورة تفاعلية لتعليم القرآن والتجويد للأطفال: نص مصحف ملوّن بأحكام التجويد، تفسير ميسّر، مؤقتات تحفيزية، وأسئلة يجيب عنها التلاميذ من جوالاتهم أثناء حصة جوجل ميت.</p>
    <div class="role-btns">
      <button class="big-role student" id="asStudent" type="button"><span class="ico">🧑‍🎓</span> أنا تلميذ</button>
    </div>
    <div class="foot-note">
      النص القرآني والتفسير الميسر وتفسير السعدي من Quran.com، التلاوة بصوت مشاري راشد العفاسي عبر EveryAyah،
      وأحكام التجويد مشروحة اعتمادًا على مراجع التجويد المذكورة داخل السبورة. لا يلزم تسجيل دخول، ولا يوجد أي مقابل مادي.
    </div>
  </div>`;
  const at = qs('#asTeacher');
  if (at) at.addEventListener('click', () => { setURL({ role: 'teacher' }); boot(); });
  qs('#asStudent').addEventListener('click', () => { setURL({ role: 'student' }); boot(); });
}

/* لوحة المعلمة بتفتح من صفحة t/ بس. أي لينك تاني — ولو فيه role=teacher — بيفضل بوابة تلميذ. */
function isTeacherPage() {
  try {
    const p = location.pathname.replace(/\/{2,}/g, '/');
    return /\/t\/[^\/]+\.html?$/i.test(p) || /\/t\/?$/i.test(p) || /\/t\/index\.html?$/i.test(p);
  } catch (e) { return false; }
}
function boot() {
  const root = qs('#app');
  const p = new URLSearchParams(location.search);
  let role = p.get('role');
  if (role === 'teacher' && !isTeacherPage()) role = 'student';
  root.innerHTML = '';
  document.body.style.background = '';
  if (role === 'teacher' && typeof renderTeacher === 'function') { document.title = 'أكاديمية أمل — لوحة المعلمة'; renderTeacher(root); }
  else if (role === 'student') { document.title = 'أكاديمية أمل — إجابات التلميذ'; renderStudent(root, ''); }
  else { document.title = 'أكاديمية أمل — سبورة القرآن التفاعلية'; renderLanding(root); }
}
window.addEventListener('DOMContentLoaded', boot);
