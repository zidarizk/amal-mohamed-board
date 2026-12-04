/* ===== التوجيه ===== */
function renderLanding(root) {
  const code = new URLSearchParams(location.search).get('room') || '';
  root.innerHTML = `
  <div class="landing">
    <img class="logo" src="${window.AMAL_LOGO}" alt="شعار المعلمة أمال محمد — معلمة قرآن">
    <div>
      <h1>المعلمة أمال محمد</h1>
      <div class="en">AMAL MOHAMED · QURAN BOARD</div>
    </div>
    <p>سبورة تفاعلية لتعليم القرآن والتجويد للأطفال: نص مصحف ملوّن بأحكام التجويد، تفسير ميسّر، مؤقتات تحفيزية، وأسئلة يجيب عنها التلاميذ من جوالاتهم أثناء حصة جوجل ميت.</p>
    <div class="role-btns">
      <button class="big-role teacher" id="asTeacher" type="button"><span class="ico">👩‍🏫</span> أنا المعلمة</button>
      <button class="big-role student" id="asStudent" type="button"><span class="ico">🧑‍🎓</span> أنا تلميذ</button>
    </div>
    <div class="foot-note">
      النص القرآني والتفسير الميسر وتفسير السعدي من Quran.com، التلاوة بصوت مشاري راشد العفاسي عبر EveryAyah،
      وأحكام التجويد مشروحة اعتمادًا على مراجع التجويد المذكورة داخل السبورة. لا يلزم تسجيل دخول، ولا يوجد أي مقابل مادي.
    </div>
  </div>`;
  qs('#asTeacher').addEventListener('click', () => { setURL({ role: 'teacher' }); boot(); });
  qs('#asStudent').addEventListener('click', () => { setURL({ role: 'student', room: code || null }); boot(); });
}

function boot() {
  const root = qs('#app');
  const p = new URLSearchParams(location.search);
  const role = p.get('role');
  root.innerHTML = '';
  document.body.style.background = '';
  if (role === 'teacher') { document.title = 'المعلمة أمال محمد — لوحة المعلمة'; renderTeacher(root); }
  else if (role === 'student') { document.title = 'المعلمة أمال محمد — إجابات التلميذ'; renderStudent(root, (p.get('room') || '').toUpperCase()); }
  else { document.title = 'المعلمة أمال محمد — سبورة القرآن التفاعلية'; renderLanding(root); }
}
window.addEventListener('DOMContentLoaded', boot);
