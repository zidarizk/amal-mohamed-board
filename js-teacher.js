/* ===== واجهة المعلمة ===== */
const T = {
  surah: store.get('surah', 112), ayah: 0, fs: store.get('fs', 1),
  code: store.get('room', null), room: null, connected: false,
  qid: 0, question: null, answers: {}, reveal: false, correct: null,
  points: store.get('points', {}), names: [],
  blanks: new Set(), blankMode: false, penOn: false,
  reciter: 'Alafasy_128kbps', audio: null, timer: null, timerEnd: 0, timerTotal: 0, timerPaused: false,
  tafsirTab: 'muyassar', word: null
};

function tafsirOf(verse, which) {
  return (which === 'saadi' ? verse.saadi : verse.muyassar) || '';
}
function curSurah() { return DATA[T.surah]; }
function curVerse() { const s = curSurah(); return s ? s.verses[T.ayah] : null; }

function renderTeacher(root) {
  const surahs = Object.values(DATA).sort((a, b) => a.n - b.n);
  const opts = surahs.map((s) => '<option value="' + s.n + '"' + (s.n === T.surah ? ' selected' : '') + '>' + esc(s.name) + ' (' + s.versesCount + ')</option>').join('');
  root.innerHTML = `
  <div class="topbar"><div class="inner">
    <div class="brand"><img src="${window.AMAL_LOGO}" alt="شعار المعلمة أمال محمد"><div>المعلمة أمال محمد<small>AMAL MOHAMED</small></div></div>
    <div class="spacer"></div>
    <div class="chip"><span class="dot" id="netdot"></span> كود الغرفة <b id="roomcode">----</b>
      <button class="btn sm ghost" id="copyLink" type="button">نسخ رابط التلاميذ</button>
      <button class="btn sm ghost" id="qrBtn" type="button">كود QR</button>
      <button class="btn sm ghost" id="newCode" type="button">غرفة جديدة</button>
    </div>
    <button class="btn sm ghost" id="quizBtn" type="button">🏆 المسابقات</button>
    <button class="btn sm ghost" id="wbBtn" type="button">🖊️ اللوحة البيضاء</button>
    <button class="btn sm ghost" id="helpBtn" type="button">طريقة الاستخدام في جوجل ميت</button>
  </div></div>
  <div class="wrap">
    <div class="grid">
      <div style="display:flex;flex-direction:column;gap:12px">
        <div class="card">
          <div class="row" style="justify-content:space-between">
            <div class="row">
              <select id="surahSel" title="اختر السورة">${opts}</select>
              <button class="btn sm" id="prevAyah" type="button">◀ السابقة</button>
              <span class="chip" style="padding:4px 10px">الآية <b id="ayahNum" style="font-size:15px">١</b></span>
              <button class="btn sm" id="nextAyah" type="button">التالية ▶</button>
            </div>
            <div class="row">
              <button class="btn sm" id="fsDown" type="button">أ-</button>
              <button class="btn sm" id="fsUp" type="button">أ+</button>
              <button class="btn sm" id="playBtn" type="button">▶ تلاوة</button>
              <button class="btn sm" id="blankBtn" type="button">إخفاء كلمات</button>
              <button class="btn sm" id="penBtn" type="button">✏️ قلم</button>
              <button class="btn sm" id="tjBtn" type="button">📚 التجويد</button>
            </div>
          </div>
          <div class="mushaf-wrap" style="margin-top:10px">
            <div class="mushaf" id="mushaf"></div>
            <canvas class="pen hidden" id="penCanvas"></canvas>
          </div>
          <div class="row" id="penBar" style="margin-top:8px;display:none">
            <span class="lbl" style="margin:0">اللون:</span>
            <button class="btn sm" data-pen="#e05b4d" type="button" style="background:#fdeceb;color:#c0392b">أحمر</button>
            <button class="btn sm" data-pen="#1565c0" type="button" style="background:#e8f0fb;color:#1565c0">أزرق</button>
            <button class="btn sm" data-pen="#1d9e6f" type="button" style="background:#e6f7ef;color:#1d9e6f">أخضر</button>
            <button class="btn sm" data-pen="#1e2f2c" type="button" style="background:#eef2f1;color:#1e2f2c">أسود</button>
            <button class="btn sm" id="penErase" type="button">ممحاة</button>
            <button class="btn sm" id="penClear" type="button">مسح الكل</button>
          </div>
          <div class="legend" id="legend"></div>
          <div class="tj-note">اضغطي على أي كلمة لشرحها، وعلى أي آية لفتح تفسيرها.</div>
        </div>
        <div class="card" id="wordCard" style="display:none">
          <h2><span class="em">💡</span> شرح الكلمة</h2>
          <div class="word-panel">
            <div class="row" style="justify-content:space-between">
              <span class="w" id="wWord"></span>
              <button class="btn sm ghost" id="wClose" type="button">إغلاق</button>
            </div>
            <div id="wTafsir" style="margin-top:6px;line-height:1.9"></div>
            <label class="lbl" style="margin-top:8px">ملاحظتك على الكلمة (تُحفظ في جهازك)</label>
            <textarea id="wNote" placeholder="مثال: (الصمد) أي الذي يقصده الناس في حوائجهم"></textarea>
          </div>
        </div>
        <div class="card">
          <h2><span class="em">📖</span> التفسير <span id="tafsirRef" style="font-weight:600;font-size:12.5px;color:var(--muted)"></span></h2>
          <div class="tabs">
            <button class="tab on" data-tab="muyassar" type="button">التفسير الميسر</button>
            <button class="tab" data-tab="saadi" type="button">تفسير السعدي</button>
          </div>
          <div class="tafsir-text" id="tafsirText"></div>
          <div class="src" id="tafsirSrc"></div>
        </div>
      </div>

      <div class="side">
        <div class="card">
          <h2><span class="em">⏱️</span> مؤقت تحفيزي</h2>
          <div class="timer-box">
            <div class="ring">
              <svg width="118" height="118" viewBox="0 0 118 118">
                <circle cx="59" cy="59" r="52" fill="none" stroke="#e9f5f1" stroke-width="11"></circle>
                <circle id="ringFg" cx="59" cy="59" r="52" fill="none" stroke="#2fb59a" stroke-width="11" stroke-linecap="round"
                  stroke-dasharray="326.7" stroke-dashoffset="0"></circle>
              </svg>
              <div class="t"><span id="tMin">00:00</span><small id="tLabel">جاهز</small></div>
            </div>
            <div style="flex:1">
              <div class="timer-msg" id="tMsg">اختاري وقتًا وابدئي</div>
              <div class="row" style="margin-top:8px">
                <button class="btn sm" data-sec="60" type="button">١ د</button>
                <button class="btn sm" data-sec="120" type="button">٢ د</button>
                <button class="btn sm" data-sec="180" type="button">٣ د</button>
                <button class="btn sm" data-sec="300" type="button">٥ د</button>
              </div>
              <div class="row" style="margin-top:8px">
                <button class="btn primary sm" id="tStart" type="button">ابدأ</button>
                <button class="btn sm" id="tPause" type="button">إيقاف مؤقت</button>
                <button class="btn sm" id="tReset" type="button">تصفير</button>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <h2><span class="em">❓</span> سؤال للتلاميذ</h2>
          <div id="qBuilder">
            <input type="text" id="qText" placeholder="اكتبي السؤال… مثال: ما معنى (الصمد)؟">
            <div id="qOpts" style="margin-top:8px"></div>
            <div class="row" style="margin-top:6px">
              <button class="btn sm ghost" id="addOpt" type="button">+ خيار</button>
              <label class="lbl" style="margin:0;display:flex;align-items:center;gap:6px">الإجابة الصحيحة
                <select id="qCorrect" style="width:auto"></select>
              </label>
            </div>
            <div class="row" style="margin-top:10px">
              <button class="btn primary" id="askBtn" type="button">اعرضي السؤال على التلاميذ</button>
            </div>
          </div>
          <div id="qLive" style="display:none">
            <div class="qtext" id="qLiveText"></div>
            <div class="bars" id="qBars"></div>
            <div class="row" style="margin-top:10px">
              <button class="btn primary sm" id="revealBtn" type="button">أظهري الإجابة الصحيحة</button>
              <button class="btn sm" id="clearQ" type="button">سؤال جديد</button>
            </div>
            <div class="src" id="qCount"></div>
          </div>
        </div>

        <div class="card">
          <h2><span class="em">🌟</span> التلاميذ والنجوم</h2>
          <div class="stu-list" id="stuList"><div class="qempty">لم ينضم أحد بعد. شاركي الكود أو رابط التلاميذ.</div></div>
          <div class="row" style="margin-top:10px">
            <button class="btn sm" id="pickBtn" type="button">اختاري تلميذًا عشوائيًا</button>
            <button class="btn sm" id="starAll" type="button">نجمة للجميع</button>
            <button class="btn sm ghost" id="joinLink2" type="button">رابط التلاميذ</button>
          </div>
        </div>
      </div>
    </div>
    <div class="foot">
      النص القرآني والتفسير من <a href="https://quran.com" target="_blank" rel="noopener">Quran.com API</a> — التفسير الميسر (مجمع الملك فهد) وتفسير السعدي.
      التلاوة: مشاري راشد العفاسي عبر <a href="https://everyayah.com" target="_blank" rel="noopener">EveryAyah</a>.
      شرح أحكام التجويد مبني على <a href="https://tjwid.com/tajweed/" target="_blank" rel="noopener">tjwid.com</a> و
      <a href="https://quranweblearning.com/complete-tajweed-rules-beginners/" target="_blank" rel="noopener">Quran Web Learning</a>.
      الاتصال بين المعلمة والتلاميذ عبر وسيط MQTT عام مجاني (بدون حساب).
    </div>
  </div>`;
  initTeacher();
}

/* ===== منطق المعلمة ===== */
function stripAr(s) {
  return String(s || '').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
}

function initTeacher() {
  T.code = T.code || makeCode();
  store.set('room', T.code);
  qs('#roomcode').textContent = T.code;
  if (!DATA[T.surah]) T.surah = 112;
  T.ayah = Math.min(T.ayah, (curSurah() ? curSurah().verses.length - 1 : 0));

  renderBoard(); renderLegend(); renderTafsir(); renderQOpts(); renderStudents();
  qs('#mushaf').style.setProperty('--fs', T.fs);

  /* --- الاتصال --- */
  T.room = new Room(T.code, 'teacher', {
    onStatus: (st, why) => {
      const d = qs('#netdot');
      d.className = 'dot ' + (st === 'on' ? 'on' : 'off');
      T.connected = st === 'on';
      if (st === 'off') toast(why || 'لا يوجد اتصال — التلاميذ لن يستطيعوا الإجابة');
    },
    onReady: () => { publishState(); },
    onMessage: (kind, msg) => {
      if (kind === 'hello' || kind === 'join') { publishState(); }
      if (kind === 'join' && msg.name) {
        if (!T.names.includes(msg.name)) { T.names.push(msg.name); toast('انضم ' + msg.name + ' 🌟'); }
        renderStudents(); publishState();
      } else if (kind === 'leave' && msg.name) {
        T.names = T.names.filter((n) => n !== msg.name); renderStudents(); publishState();
      } else if (kind === 'answer' && msg.name) {
        if (!T.question || msg.qid !== T.question.id) return;
        if (!T.names.includes(msg.name)) T.names.push(msg.name);
        T.answers[msg.name] = { choice: msg.choice, ts: msg.ts || Date.now() };
        beep(880, 0.06, 'sine', 0.08);
        renderBars(); renderStudents();
      }
    }
  });
  T.room.connect();
  setInterval(() => { if (T.connected) publishState(); }, 15000);

  /* --- التنقل والسورة --- */
  qs('#surahSel').addEventListener('change', (e) => {
    T.surah = +e.target.value; T.ayah = 0; T.blanks.clear(); store.set('surah', T.surah);
    renderBoard(); renderTafsir(); renderLegend();
  });
  qs('#prevAyah').addEventListener('click', () => moveAyah(-1));
  qs('#nextAyah').addEventListener('click', () => moveAyah(1));
  qs('#fsUp').addEventListener('click', () => { T.fs = Math.min(1.7, T.fs + 0.1); store.set('fs', T.fs); qs('#mushaf').style.setProperty('--fs', T.fs); });
  qs('#fsDown').addEventListener('click', () => { T.fs = Math.max(0.7, T.fs - 0.1); store.set('fs', T.fs); qs('#mushaf').style.setProperty('--fs', T.fs); });

  qs('#playBtn').addEventListener('click', playAyah);
  qs('#blankBtn').addEventListener('click', () => {
    T.blankMode = !T.blankMode; T.blanks.clear();
    qs('#blankBtn').classList.toggle('primary', T.blankMode);
    if (T.blankMode) fillBlanks();
    renderBoard();
    toast(T.blankMode ? 'وضع إخفاء الكلمات: اضغطي الكلمة لكشفها' : 'عرض عادي');
  });

  /* --- النقر على الآيات والكلمات --- */
  qs('#mushaf').addEventListener('click', (e) => {
    const w = e.target.closest('.word');
    if (w) {
      const key = w.dataset.key, wi = +w.dataset.w;
      if (w.classList.contains('blank')) { T.blanks.delete(wi); renderBoard(); return; }
      showWord(key, wi); return;
    }
    const a = e.target.closest('.ayah');
    if (a) { T.ayah = +a.dataset.i; renderBoard(); renderTafsir(); }
  });

  /* --- التفسير --- */
  qsa('.tab').forEach((b) => b.addEventListener('click', () => {
    qsa('.tab').forEach((x) => x.classList.remove('on')); b.classList.add('on');
    T.tafsirTab = b.dataset.tab; renderTafsir();
  }));

  /* --- المؤقت --- */
  qsa('[data-sec]').forEach((b) => b.addEventListener('click', () => setTimer(+b.dataset.sec)));
  qs('#tStart').addEventListener('click', () => {
    if (!T.timerTotal) setTimer(120);
    if (T.timerPaused) { T.timerEnd = Date.now() + T.remain; T.timerPaused = false; }
    startTicker(); toast('ابدأنا المؤقت ⏱️');
  });
  qs('#tPause').addEventListener('click', () => {
    if (!T.timerTotal || T.timerPaused) return;
    T.remain = Math.max(0, T.timerEnd - Date.now()); T.timerPaused = true;
    clearInterval(T.timer); qs('#tLabel').textContent = 'متوقف'; beep(400, 0.1);
  });
  qs('#tReset').addEventListener('click', () => { clearInterval(T.timer); T.timerTotal = 0; T.timerPaused = false; drawRing(1); qs('#tMin').textContent = '00:00'; qs('#tLabel').textContent = 'جاهز'; qs('#tMsg').textContent = 'اختاري وقتًا وابدئي'; });

  /* --- السؤال --- */
  qs('#addOpt').addEventListener('click', () => { if (qsa('#qOpts .opt-input').length < 4) { renderQOpts(qsa('#qOpts input').map((i) => i.value)); } });
  qs('#askBtn').addEventListener('click', askQuestion);
  qs('#revealBtn').addEventListener('click', () => {
    if (!T.question) return;
    T.reveal = true; T.correct = +qs('#qCorrect').value;
    publishState(); renderBars(); sndWin(); confetti(50);
    toast('تم إظهار الإجابة الصحيحة');
  });
  qs('#clearQ').addEventListener('click', () => {
    T.question = null; T.reveal = false; T.answers = {};
    qs('#qLive').style.display = 'none'; qs('#qBuilder').style.display = '';
    publishState();
  });

  /* --- التلاميذ --- */
  qs('#stuList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-star]');
    if (!b) return;
const T = {
  surah: store.get('surah', 112), ayah: 0, fs: store.get('fs', 1),
  code: store.get('room', null), room: null, connected: false,
  qid: 0, question: null, answers: {}, reveal: false, correct: null,
  points: store.get('points', {}), names: [],
  blanks: new Set(), blankMode: false, penOn: false,
  reciter: 'Alafasy_128kbps', audio: null, timer: null, timerEnd: 0, timerTotal: 0, timerPaused: false,
  tafsirTab: 'muyassar', word: null
};

function tafsirOf(verse, which) {
  return (which === 'saadi' ? verse.saadi : verse.muyassar) || '';
}
function curSurah() { return DATA[T.surah]; }
function curVerse() { const s = curSurah(); return s ? s.verses[T.ayah] : null; }

function renderTeacher(root) {
  const surahs = Object.values(DATA).sort((a, b) => a.n - b.n);
  const opts = surahs.map((s) => '<option value="' + s.n + '"' + (s.n === T.surah ? ' selected' : '') + '>' + esc(s.name) + ' (' + s.versesCount + ')</option>').join('');
  root.innerHTML = `
  <div class="topbar"><div class="inner">
    <div class="brand"><img src="${window.AMAL_LOGO}" alt="شعار المعلمة أمال محمد"><div>المعلمة أمال محمد<small>AMAL MOHAMED</small></div></div>
    <div class="spacer"></div>
    <div class="chip"><span class="dot" id="netdot"></span> كود الغرفة <b id="roomcode">----</b>
      <button class="btn sm ghost" id="copyLink" type="button">نسخ رابط التلاميذ</button>
      <button class="btn sm ghost" id="qrBtn" type="button">كود QR</button>
      <button class="btn sm ghost" id="newCode" type="button">غرفة جديدة</button>
    </div>
    <button class="btn sm ghost" id="quizBtn" type="button">🏆 المسابقات</button>
    <button class="btn sm ghost" id="wbBtn" type="button">🖊️ اللوحة البيضاء</button>
    <button class="btn sm ghost" id="muteBtn" type="button">🔔 الصوت</button>
    <button class="btn sm ghost" id="helpBtn" type="button">طريقة الاستخدام في جوجل ميت</button>
  </div></div>
  <div class="wrap">
    <div class="grid">
      <div style="display:flex;flex-direction:column;gap:12px">
        <div class="card">
          <div class="row" style="justify-content:space-between">
            <div class="row">
              <select id="surahSel" title="اختر السورة">${opts}</select>
              <button class="btn sm" id="prevAyah" type="button">◀ السابقة</button>
              <span class="chip" style="padding:4px 10px">الآية <b id="ayahNum" style="font-size:15px">١</b></span>
              <button class="btn sm" id="nextAyah" type="button">التالية ▶</button>
            </div>
            <div class="row">
              <button class="btn sm" id="fsDown" type="button">أ-</button>
              <button class="btn sm" id="fsUp" type="button">أ+</button>
              <button class="btn sm" id="playBtn" type="button">▶ تلاوة</button>
              <button class="btn sm" id="blankBtn" type="button">إخفاء كلمات</button>
              <button class="btn sm" id="penBtn" type="button">✏️ قلم</button>
              <button class="btn sm" id="tjBtn" type="button">📚 التجويد</button>
            </div>
          </div>
          <div class="mushaf-wrap" style="margin-top:10px">
            <div class="mushaf" id="mushaf"></div>
            <canvas class="pen hidden" id="penCanvas"></canvas>
          </div>
          <div class="row" id="penBar" style="margin-top:8px;display:none">
            <span class="lbl" style="margin:0">اللون:</span>
            <button class="btn sm" data-pen="#e05b4d" type="button" style="background:#fdeceb;color:#c0392b">أحمر</button>
            <button class="btn sm" data-pen="#1565c0" type="button" style="background:#e8f0fb;color:#1565c0">أزرق</button>
            <button class="btn sm" data-pen="#1d9e6f" type="button" style="background:#e6f7ef;color:#1d9e6f">أخضر</button>
            <button class="btn sm" data-pen="#1e2f2c" type="button" style="background:#eef2f1;color:#1e2f2c">أسود</button>
            <button class="btn sm" id="penErase" type="button">ممحاة</button>
            <button class="btn sm" id="penClear" type="button">مسح الكل</button>
          </div>
          <div class="legend" id="legend"></div>
          <div class="tj-note">اضغطي على أي كلمة لشرحها، وعلى أي آية لفتح تفسيرها.</div>
        </div>
        <div class="card" id="wordCard" style="display:none">
          <h2><span class="em">💡</span> شرح الكلمة</h2>
          <div class="word-panel">
            <div class="row" style="justify-content:space-between">
              <span class="w" id="wWord"></span>
              <button class="btn sm ghost" id="wClose" type="button">إغلاق</button>
            </div>
            <div id="wTafsir" style="margin-top:6px;line-height:1.9"></div>
            <label class="lbl" style="margin-top:8px">ملاحظتك على الكلمة (تُحفظ في جهازك)</label>
            <textarea id="wNote" placeholder="مثال: (الصمد) أي الذي يقصده الناس في حوائجهم"></textarea>
          </div>
        </div>
        <div class="card">
          <h2><span class="em">📖</span> التفسير <span id="tafsirRef" style="font-weight:600;font-size:12.5px;color:var(--muted)"></span></h2>
          <div class="tabs">
            <button class="tab on" data-tab="muyassar" type="button">التفسير الميسر</button>
            <button class="tab" data-tab="saadi" type="button">تفسير السعدي</button>
          </div>
          <div class="tafsir-text" id="tafsirText"></div>
          <div class="src" id="tafsirSrc"></div>
        </div>
      </div>

      <div class="side">
        <div class="card">
          <h2><span class="em">⏱️</span> مؤقت تحفيزي</h2>
          <div class="timer-box">
            <div class="ring">
              <svg width="118" height="118" viewBox="0 0 118 118">
                <circle cx="59" cy="59" r="52" fill="none" stroke="#e9f5f1" stroke-width="11"></circle>
                <circle id="ringFg" cx="59" cy="59" r="52" fill="none" stroke="#2fb59a" stroke-width="11" stroke-linecap="round"
                  stroke-dasharray="326.7" stroke-dashoffset="0"></circle>
              </svg>
              <div class="t"><span id="tMin">00:00</span><small id="tLabel">جاهز</small></div>
            </div>
            <div style="flex:1">
              <div class="timer-msg" id="tMsg">اختاري وقتًا وابدئي</div>
              <div class="row" style="margin-top:8px">
                <button class="btn sm" data-sec="60" type="button">١ د</button>
                <button class="btn sm" data-sec="120" type="button">٢ د</button>
                <button class="btn sm" data-sec="180" type="button">٣ د</button>
                <button class="btn sm" data-sec="300" type="button">٥ د</button>
              </div>
              <div class="row" style="margin-top:8px">
                <button class="btn primary sm" id="tStart" type="button">ابدأ</button>
                <button class="btn sm" id="tPause" type="button">إيقاف مؤقت</button>
                <button class="btn sm" id="tReset" type="button">تصفير</button>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <h2><span class="em">❓</span> سؤال للتلاميذ</h2>
          <div id="qBuilder">
            <input type="text" id="qText" placeholder="اكتبي السؤال… مثال: ما معنى (الصمد)؟">
            <div id="qOpts" style="margin-top:8px"></div>
            <div class="row" style="margin-top:6px">
              <button class="btn sm ghost" id="addOpt" type="button">+ خيار</button>
              <label class="lbl" style="margin:0;display:flex;align-items:center;gap:6px">الإجابة الصحيحة
                <select id="qCorrect" style="width:auto"></select>
              </label>
            </div>
            <div class="row" style="margin-top:10px">
              <button class="btn primary" id="askBtn" type="button">اعرضي السؤال على التلاميذ</button>
            </div>
          </div>
          <div id="qLive" style="display:none">
            <div class="qtext" id="qLiveText"></div>
            <div class="bars" id="qBars"></div>
            <div class="row" style="margin-top:10px">
              <button class="btn primary sm" id="revealBtn" type="button">أظهري الإجابة الصحيحة</button>
              <button class="btn sm" id="clearQ" type="button">سؤال جديد</button>
            </div>
            <div class="src" id="qCount"></div>
          </div>
        </div>

        <div class="card">
          <h2><span class="em">🖊️</span> لوحات التلاميذ <span style="font-weight:600;font-size:12.5px;color:var(--muted)">(ما يكتبه التلميذ يظهر هنا)</span></h2>
          <div class="draw-grid" id="drawGrid"><div class="qempty">لم يرسل أحد لوحة بعد. التلميذ يفتح «لوحتي» على جواله ويكتب أو يرسم.</div></div>
          <div class="row" style="margin-top:10px">
            <button class="btn sm ghost" id="drawClear" type="button">مسح اللوحات</button>
          </div>
        </div>

        <div class="card">
          <h2><span class="em">🌟</span> التلاميذ والنجوم</h2>
          <div class="stu-list" id="stuList"><div class="qempty">لم ينضم أحد بعد. شاركي الكود أو رابط التلاميذ.</div></div>
          <div class="row" style="margin-top:10px">
            <button class="btn sm" id="pickBtn" type="button">اختاري تلميذًا عشوائيًا</button>
            <button class="btn sm" id="starAll" type="button">نجمة للجميع</button>
            <button class="btn sm ghost" id="joinLink2" type="button">رابط التلاميذ</button>
          </div>
        </div>
      </div>
    </div>
    <div class="foot">
      النص القرآني والتفسير من <a href="https://quran.com" target="_blank" rel="noopener">Quran.com API</a> — التفسير الميسر (مجمع الملك فهد) وتفسير السعدي.
      التلاوة: مشاري راشد العفاسي عبر <a href="https://everyayah.com" target="_blank" rel="noopener">EveryAyah</a>.
      شرح أحكام التجويد مبني على <a href="https://tjwid.com/tajweed/" target="_blank" rel="noopener">tjwid.com</a> و
      <a href="https://quranweblearning.com/complete-tajweed-rules-beginners/" target="_blank" rel="noopener">Quran Web Learning</a>.
      الاتصال بين المعلمة والتلاميذ عبر وسيط MQTT عام مجاني (بدون حساب).
    </div>
  </div>`;
  initTeacher();
}

/* ===== منطق المعلمة ===== */
function stripAr(s) {
  return String(s || '').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
}

function initTeacher() {
  T.code = T.code || makeCode();
  store.set('room', T.code);
  qs('#roomcode').textContent = T.code;
  if (!DATA[T.surah]) T.surah = 112;
  T.ayah = Math.min(T.ayah, (curSurah() ? curSurah().verses.length - 1 : 0));

  renderBoard(); renderLegend(); renderTafsir(); renderQOpts(); renderStudents();
  qs('#mushaf').style.setProperty('--fs', T.fs);

  /* --- الاتصال --- */
  T.room = new Room(T.code, 'teacher', {
    onStatus: (st, why) => {
      const d = qs('#netdot');
      d.className = 'dot ' + (st === 'on' ? 'on' : 'off');
      T.connected = st === 'on';
      if (st === 'off') toast(why || 'لا يوجد اتصال — التلاميذ لن يستطيعوا الإجابة');
    },
    onReady: () => { publishState(); },
    onMessage: (kind, msg) => {
      if (kind === 'hello' || kind === 'join') { publishState(); }
      if (kind === 'join' && msg.name) {
        if (!T.names.includes(msg.name)) { T.names.push(msg.name); toast('انضم ' + msg.name + ' 🌟'); }
        renderStudents(); publishState();
      } else if (kind === 'leave' && msg.name) {
        T.names = T.names.filter((n) => n !== msg.name); renderStudents(); publishState();
      } else if (kind === 'draw' && msg.name) {
        if (!T.draws) T.draws = {};
        T.draws[msg.name] = { img: msg.img || '', text: msg.text || '', ts: msg.ts || Date.now() };
        renderDraws();
      } else if (kind === 'answer' && msg.name) {
        if (!T.question || msg.qid !== T.question.id) return;
        if (!T.names.includes(msg.name)) T.names.push(msg.name);
        T.answers[msg.name] = { choice: msg.choice, ts: msg.ts || Date.now() };
        beep(880, 0.06, 'sine', 0.08);
        renderBars(); renderStudents();
      }
    }
  });
  T.room.connect();
  setInterval(() => { if (T.connected) publishState(); }, 15000);

  /* --- التنقل والسورة --- */
  qs('#surahSel').addEventListener('change', (e) => {
    T.surah = +e.target.value; T.ayah = 0; T.blanks.clear(); store.set('surah', T.surah);
    renderBoard(); renderTafsir(); renderLegend();
  });
  qs('#prevAyah').addEventListener('click', () => moveAyah(-1));
  qs('#nextAyah').addEventListener('click', () => moveAyah(1));
  qs('#fsUp').addEventListener('click', () => { T.fs = Math.min(1.7, T.fs + 0.1); store.set('fs', T.fs); qs('#mushaf').style.setProperty('--fs', T.fs); });
  qs('#fsDown').addEventListener('click', () => { T.fs = Math.max(0.7, T.fs - 0.1); store.set('fs', T.fs); qs('#mushaf').style.setProperty('--fs', T.fs); });

  qs('#playBtn').addEventListener('click', playAyah);
  qs('#blankBtn').addEventListener('click', () => {
    T.blankMode = !T.blankMode; T.blanks.clear();
    qs('#blankBtn').classList.toggle('primary', T.blankMode);
    if (T.blankMode) fillBlanks();
    renderBoard();
    toast(T.blankMode ? 'وضع إخفاء الكلمات: اضغطي الكلمة لكشفها' : 'عرض عادي');
  });

  /* --- النقر على الآيات والكلمات --- */
  qs('#mushaf').addEventListener('click', (e) => {
    const w = e.target.closest('.word');
    if (w) {
      const key = w.dataset.key, wi = +w.dataset.w;
      if (w.classList.contains('blank')) { T.blanks.delete(wi); renderBoard(); return; }
      showWord(key, wi); return;
    }
    const a = e.target.closest('.ayah');
    if (a) { T.ayah = +a.dataset.i; renderBoard(); renderTafsir(); }
  });

  /* --- التفسير --- */
  qsa('.tab').forEach((b) => b.addEventListener('click', () => {
    qsa('.tab').forEach((x) => x.classList.remove('on')); b.classList.add('on');
    T.tafsirTab = b.dataset.tab; renderTafsir();
  }));

  /* --- المؤقت --- */
  qsa('[data-sec]').forEach((b) => b.addEventListener('click', () => setTimer(+b.dataset.sec)));
  qs('#tStart').addEventListener('click', () => {
    if (!T.timerTotal) setTimer(120);
    if (T.timerPaused) { T.timerEnd = Date.now() + T.remain; T.timerPaused = false; }
    startTicker(); toast('ابدأنا المؤقت ⏱️');
  });
  qs('#tPause').addEventListener('click', () => {
    if (!T.timerTotal || T.timerPaused) return;
    T.remain = Math.max(0, T.timerEnd - Date.now()); T.timerPaused = true;
    clearInterval(T.timer); qs('#tLabel').textContent = 'متوقف'; beep(400, 0.1);
  });
  qs('#tReset').addEventListener('click', () => { clearInterval(T.timer); T.timerTotal = 0; T.timerPaused = false; drawRing(1); qs('#tMin').textContent = '00:00'; qs('#tLabel').textContent = 'جاهز'; qs('#tMsg').textContent = 'اختاري وقتًا وابدئي'; });

  /* --- السؤال --- */
  qs('#addOpt').addEventListener('click', () => { if (qsa('#qOpts .opt-input').length < 4) { renderQOpts(qsa('#qOpts input').map((i) => i.value)); } });
  qs('#askBtn').addEventListener('click', askQuestion);
  qs('#revealBtn').addEventListener('click', () => {
    if (!T.question) return;
    T.reveal = true; T.correct = +qs('#qCorrect').value;
    publishState(); renderBars(); sndWin(); confetti(50);
    toast('تم إظهار الإجابة الصحيحة');
  });
  qs('#clearQ').addEventListener('click', () => {
    T.question = null; T.reveal = false; T.answers = {};
    qs('#qLive').style.display = 'none'; qs('#qBuilder').style.display = '';
    publishState();
  });

  /* --- التلاميذ --- */
  qs('#stuList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-star]');
    if (!b) return;
    const name = b.dataset.star, d = +b.dataset.d;
    T.points[name] = Math.max(0, (T.points[name] || 0) + d);
    store.set('points', T.points); renderStudents(); publishState();
    if (d > 0) sndOk();
  });
  qs('#starAll').addEventListener('click', () => {
    if (!T.names.length) return toast('لا يوجد تلاميذ بعد');
    T.names.forEach((n) => { T.points[n] = (T.points[n] || 0) + 1; });
    store.set('points', T.points); renderStudents(); publishState(); sndWin(); confetti(24);
  });
  qs('#pickBtn').addEventListener('click', pickStudent);

  /* --- القلم --- */
  qs('#penBtn').addEventListener('click', togglePen);
  qs('#tjBtn').addEventListener('click', showTajweed);
  qsa('[data-pen]').forEach((b) => b.addEventListener('click', () => { PEN.color = b.dataset.pen; PEN.erase = false; }));
  qs('#penErase').addEventListener('click', () => { PEN.erase = true; });
  qs('#penClear').addEventListener('click', () => { PEN.strokes = []; drawStrokes(); });

  /* --- روابط --- */
  qs('#copyLink').addEventListener('click', copyStudentLink);
  qs('#joinLink2').addEventListener('click', copyStudentLink);
  qs('#qrBtn').addEventListener('click', showQR);
  qs('#newCode').addEventListener('click', () => {
    T.code = makeCode(); store.set('room', T.code); qs('#roomcode').textContent = T.code;
    if (T.room && T.room.client) { try { T.room.client.end(true); } catch (e) {} }
    T.names = []; T.answers = {}; renderStudents();
    T.room = new Room(T.code, 'teacher', T.room.h); T.room.connect();
    toast('غرفة جديدة: ' + T.code);
  });
  qs('#helpBtn').addEventListener('click', showHelp);
  qs('#muteBtn').addEventListener('click', () => { setSound(!SOUND); qs('#muteBtn').textContent = soundLabel(); if (SOUND) sndOk(); });
  qs('#muteBtn').textContent = soundLabel();
  qs('#quizBtn').addEventListener('click', () => window.openQuiz && window.openQuiz());
  qs('#wbBtn').addEventListener('click', () => window.openWhiteboard && window.openWhiteboard());
  qs('#wClose').addEventListener('click', () => { qs('#wordCard').style.display = 'none'; qs('#mushaf').querySelectorAll('.word.active').forEach((w) => w.classList.remove('active')); });
  qs('#wNote').addEventListener('input', () => { if (T.word) store.set('note:' + T.word.key + ':' + T.word.wi, qs('#wNote').value); });

  window.addEventListener('resize', () => { if (T.penOn) sizeCanvas(); });
}

function moveAyah(d) {
  const s = curSurah(); if (!s) return;
  T.ayah = Math.max(0, Math.min(s.verses.length - 1, T.ayah + d));
  T.blanks.clear(); if (T.blankMode) fillBlanks();
  renderBoard(); renderTafsir();
}
function fillBlanks() {
  const v = curVerse(); if (!v) return;
  const n = ayahWords(v).length;
  for (let i = 0; i < n; i++) if (i % 3 === 1 && ayahWords(v)[i].length > 2) T.blanks.add(i);
}
function renderBoard() {
  const s = curSurah(); if (!s) return;
  let html = '';
  if (s.bismillah) html += '<span class="bism">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</span>';
  s.verses.forEach((v, i) => {
    const blanks = (T.blankMode && i === T.ayah) ? T.blanks : null;
    html += '<span class="ayah' + (i === T.ayah ? ' cur' : '') + '" data-i="' + i + '" data-key="' + v.key + '">' +
      wordsHTML(v, { blanks }) + '<span class="num">' + arNum(v.n) + '</span> </span>';
  });
  qs('#mushaf').innerHTML = html;
  const v = curVerse();
  qs('#ayahNum').textContent = v ? arNum(v.n) : '١';
  qs('#ayahNum').parentElement.childNodes[1].textContent = ' ' + (v ? v.key.split(':')[0] : '');
  qs('#ayahNum').parentElement.innerHTML = 'الآية <b id="ayahNum" style="font-size:15px">' + (v ? arNum(v.n) : '١') + '</b>';
  if (T.penOn) drawStrokes();
}
function renderLegend() {
  const v = curVerse(); if (!v) return;
  const classes = new Set();
  ayahWords(v).forEach((w) => w.forEach((c) => { if (c.cls && TAJWEED[c.cls]) classes.add(c.cls); }));
  qs('#legend').innerHTML = Array.from(classes).map((c) =>
    '<span title="' + esc(TAJWEED[c].hint) + '"><i style="background:' + TAJWEED[c].color + '"></i>' + esc(TAJWEED[c].name) + '</span>').join('');
}
function renderTafsir() {
  const v = curVerse(); if (!v) return;
  const txt = tafsirOf(v, T.tafsirTab);
  qs('#tafsirRef').textContent = '— ' + (curSurah() ? curSurah().name : '') + ' · الآية ' + arNum(v.n);
  qs('#tafsirText').textContent = txt || 'لا يوجد تفسير لهذه الآية في المصدر المحدد.';
  qs('#tafsirSrc').textContent = T.tafsirTab === 'saadi'
    ? 'المصدر: تفسير السعدي (تيسير الكريم الرحمن) — عبر Quran.com API'
    : 'المصدر: التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف — عبر Quran.com API';
}
function showWord(key, wi) {
  const s = curSurah(); const v = s.verses.find((x) => x.key === key); if (!v) return;
  const words = ayahWords(v);
  const chars = words[wi] || [];
  const wordText = chars.map((c) => c.c).join('');
  T.word = { key, wi };
  qs('#wordCard').style.display = '';
  qs('#wWord').textContent = wordText;
  const t = tafsirOf(v, T.tafsirTab) || '';
  const plain = stripAr(t), target = stripAr(wordText);
  let html = esc(t);
  const idx = target.length > 1 ? plain.indexOf(target) : -1;
  if (idx > -1) {
    const start = t.split('').length; // fallback: rebuild via mapping
    html = highlightIn(t, idx, target.length);
  }
  qs('#wTafsir').innerHTML = html;
  qs('#wNote').value = store.get('note:' + key + ':' + wi, '');
  qsa('.word').forEach((w) => w.classList.toggle('active', w.dataset.key === key && +w.dataset.w === wi));
  qs('#wordCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function highlightIn(text, plainIdx, len) {
  let pi = -1, out = '', i = 0;
  const map = [];
  for (let k = 0; k < text.length; k++) {
    const st = stripAr(text[k]);
    if (st.length === 1) { pi++; map[pi] = k; }
  }
  if (plainIdx + len - 1 >= map.length) return esc(text);
  const a = map[plainIdx], b = map[plainIdx + len - 1];
  return esc(text.slice(0, a)) + '<mark>' + esc(text.slice(a, b + 1)) + '</mark>' + esc(text.slice(b + 1));
}
function playAyah() {
  const v = curVerse(); if (!v) return;
  const s = curSurah();
  const p3 = (x) => String(x).padStart(3, '0');
  const url = 'https://everyayah.com/data/' + T.reciter + '/' + p3(s.n) + p3(v.n) + '.mp3';
  if (!T.audio) T.audio = new Audio();
  T.audio.src = url;
  T.audio.play().then(() => { qs('#playBtn').textContent = '⏸ إيقاف'; })
    .catch(() => toast('تعذر تشغيل التلاوة — تحققي من الإنترنت'));
  T.audio.onended = () => { qs('#playBtn').textContent = '▶ تلاوة'; };
}

/* ===== المؤقت ===== */
const T_MSGS = ['ما شاء الله، استمري 🌟', 'أنتِ قادرة، باقي القليل 💪', 'ركزي في الآية وتأمليها ✨', 'الله يحفظك، أحسنتِ 🌸', 'خذي نفسًا عميقًا ثم أكملي 🫧'];
function drawRing(frac) {
  const c = 2 * Math.PI * 52;
  const fg = qs('#ringFg'); if (!fg) return;
  fg.setAttribute('stroke-dasharray', c.toFixed(1));
  fg.setAttribute('stroke-dashoffset', (c * (1 - frac)).toFixed(1));
  fg.setAttribute('stroke', frac > 0.35 ? '#2fb59a' : (frac > 0.15 ? '#f7b731' : '#ff7a59'));
}
function setTimer(sec) {
  clearInterval(T.timer);
  T.timerTotal = sec * 1000; T.timerEnd = Date.now() + sec * 1000; T.timerPaused = false;
  qs('#tLabel').textContent = 'جارٍ'; drawRing(1); qs('#tMin').textContent = fmt(sec);
  qs('#tMsg').textContent = T_MSGS[0];
  startTicker();
}
function fmt(sec) { const m = Math.floor(sec / 60), s = Math.floor(sec % 60); return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); }
function startTicker() {
  clearInterval(T.timer);
  let lastMsg = 0;
  T.timer = setInterval(() => {
    if (T.timerPaused) return;
    const left = Math.max(0, T.timerEnd - Date.now());
    const frac = T.timerTotal ? left / T.timerTotal : 0;
    qs('#tMin').textContent = fmt(left / 1000);
    drawRing(frac);
    if (left <= 5000 && left > 0) sndTick();
    const idx = Math.floor((T.timerTotal - left) / 15000) % T_MSGS.length;
    if (idx !== lastMsg) { lastMsg = idx; qs('#tMsg').textContent = T_MSGS[idx]; }
    if (left <= 0) {
      clearInterval(T.timer); T.timerTotal = 0;
      qs('#tLabel').textContent = 'انتهى'; qs('#tMsg').textContent = 'انتهى الوقت! جاهزة للإجابة؟ 🎉';
      sndTimer(); confetti(40);
    }
  }, 250);
}

/* ===== السؤال ===== */
const LETTERS = ['أ', 'ب', 'ج', 'د'];
function renderQOpts(values) {
  const vals = values && values.length ? values : ['', ''];
  const box = qs('#qOpts');
  box.innerHTML = vals.map((v, i) =>
    '<div class="opt-input"><span class="tag">' + LETTERS[i] + '</span><input type="text" data-opt="' + i + '" value="' + esc(v) + '" placeholder="الخيار ' + LETTERS[i] + '"></div>').join('');
  const sel = qs('#qCorrect');
  const prev = sel.value;
  sel.innerHTML = vals.map((v, i) => '<option value="' + i + '">' + LETTERS[i] + '</option>').join('');
  if (prev !== '' && +prev < vals.length) sel.value = prev;
}
function askQuestion() {
  const text = qs('#qText').value.trim();
  const opts = qsa('#qOpts input').map((i) => i.value.trim()).filter(Boolean);
  if (!text) return toast('اكتبي السؤال أولًا');
  if (opts.length < 2) return toast('اكتبي خيارين على الأقل');
  T.qid++;
  T.question = { id: T.qid, text, options: opts.map((label, i) => ({ k: LETTERS[i], label })) };
  T.reveal = false; T.correct = null; T.answers = {};
  qs('#qBuilder').style.display = 'none';
  qs('#qLive').style.display = '';
  qs('#qLiveText').textContent = text;
  qs('#qCorrect').value = Math.min(+qs('#qCorrect').value, opts.length - 1);
  publishState(); renderBars();
  toast('ظهر السؤال على أجهزة التلاميذ 📱'); beep(880, 0.1);
}
function renderBars() {
  const box = qs('#qBars'); if (!box) return;
  if (!T.question) { box.innerHTML = ''; qs('#qCount').textContent = ''; return; }
  const counts = T.question.options.map(() => 0);
  const who = T.question.options.map(() => []);
  Object.entries(T.answers).forEach(([name, a]) => {
    if (a.choice >= 0 && a.choice < counts.length) { counts[a.choice]++; who[a.choice].push(name); }
  });
  const total = counts.reduce((x, y) => x + y, 0);
  box.innerHTML = T.question.options.map((o, i) => {
    const pct = total ? Math.round((counts[i] / total) * 100) : 0;
    const cls = T.reveal ? (i === T.correct ? ' correct' : ' wrong') : '';
    return '<div class="bar-row"><div class="bar-top"><span>' + esc(o.k + ') ' + o.label) + (T.reveal && i === T.correct ? ' ✅' : '') + '</span><span>' + counts[i] + ' · ' + pct + '%</span></div>' +
      '<div class="bar' + cls + '"><i style="width:' + pct + '%"></i></div>' +
      '<div class="names">' + esc(who[i].join('، ')) + '</div></div>';
  }).join('');
  qs('#qCount').textContent = total ? 'أجاب ' + total + ' من ' + T.names.length + ' تلميذ' : 'لم يجب أحد بعد…';
  qs('#revealBtn').disabled = !total;
}
function publishState() {
  if (!T.room || !T.room.connected) return;
  const s = curSurah(), v = curVerse();
  T.room.publish(T.room.topic + 'state', {
    ts: Date.now(), teacher: true,
    surah: s ? s.n : null, surahName: s ? s.name : '', ayahNum: v ? v.n : 0, ayahText: v ? v.text : '',
    q: T.question ? { id: T.question.id, text: T.question.text, options: T.question.options, reveal: T.reveal, correct: T.correct } : null,
    points: T.points, names: T.names
  }, false);
}

/* ===== التلاميذ ===== */
function renderDraws() {
  const grid = qs('#drawGrid'); if (!grid) return;
  const list = Object.entries(T.draws || {}).sort((a, b) => b[1].ts - a[1].ts);
  if (!list.length) { grid.innerHTML = '<div class="qempty">لم يرسل أحد لوحة بعد.</div>'; return; }
  grid.innerHTML = list.map(([name, d]) => (
    '<div class="draw-card"><div class="draw-name">' + esc(name) + '</div>' +
    (d.img ? '<img src="' + d.img + '" alt="لوحة ' + esc(name) + '">' : '') +
    (d.text ? '<div class="draw-txt">' + esc(d.text) + '</div>' : '') + '</div>'
  )).join('');
}

function renderStudents() {
  const box = qs('#stuList'); if (!box) return;
  if (!T.names.length) { box.innerHTML = '<div class="qempty">لم ينضم أحد بعد. شاركي الكود أو رابط التلاميذ.</div>'; return; }
  box.innerHTML = T.names.map((n) => {
    const ans = T.answers[n];
    const state = ans && T.question ? '<span class="answered">أجاب ✓</span>' : '';
    const stars = T.points[n] || 0;
    return '<div class="stu" data-name="' + esc(n) + '"><b>' + esc(n) + '</b>' + state +
      '<span class="stars">' + (stars ? '⭐ ' + stars : '') + '</span>' +
      '<button class="btn sm ghost" data-star="' + esc(n) + '" data-d="1" type="button" title="نجمة">＋</button>' +
      '<button class="btn sm ghost" data-star="' + esc(n) + '" data-d="-1" type="button" title="خصم">－</button></div>';
  }).join('');
}
function pickStudent() {
  if (!T.names.length) return toast('لا يوجد تلاميذ بعد');
  let n = 0;
  const iv = setInterval(() => {
    qsa('.stu').forEach((s) => s.classList.remove('picked'));
    const el = qsa('.stu')[Math.floor(Math.random() * T.names.length)];
    if (el) el.classList.add('picked');
    if (++n > 14) {
      clearInterval(iv);
      const name = T.names[Math.floor(Math.random() * T.names.length)];
      qsa('.stu').forEach((s) => s.classList.toggle('picked', s.dataset.name === name));
      qs('#tMsg').textContent = 'دور ' + name + ' 🌟';
      sndWin(); confetti(18);
    }
  }, 110);
}

/* ===== القلم ===== */
const PEN = { on: false, color: '#e05b4d', erase: false, strokes: [], drawing: false, last: null };
function sizeCanvas() {
  const c = qs('#penCanvas'); if (!c) return;
  const wrap = c.parentElement, r = wrap.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  c.width = Math.max(1, Math.round(r.width * dpr));
  c.height = Math.max(1, Math.round(r.height * dpr));
  c.style.width = r.width + 'px'; c.style.height = r.height + 'px';
  const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawStrokes();
}
function drawStrokes() {
  const c = qs('#penCanvas'); if (!c) return;
  const ctx = c.getContext('2d'), r = c.getBoundingClientRect();
  ctx.clearRect(0, 0, r.width, r.height);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  PEN.strokes.forEach((s) => {
    ctx.beginPath();
    ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
    ctx.strokeStyle = s.color; ctx.lineWidth = s.size;
    s.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.stroke();
  });
  ctx.globalCompositeOperation = 'source-over';
}
function togglePen() {
  PEN.on = !PEN.on;
  const c = qs('#penCanvas');
  c.classList.toggle('hidden', !PEN.on);
  qs('#penBar').style.display = PEN.on ? 'flex' : 'none';
  qs('#penBtn').classList.toggle('primary', PEN.on);
  if (PEN.on) {
    sizeCanvas();
    c.onpointerdown = (e) => {
      PEN.drawing = true;
      const r = c.getBoundingClientRect();
      PEN.strokes.push({ color: PEN.color, size: PEN.erase ? 26 : 4, erase: PEN.erase, pts: [[e.clientX - r.left, e.clientY - r.top]] });
      c.setPointerCapture(e.pointerId);
    };
    c.onpointermove = (e) => {
      if (!PEN.drawing) return;
      const r = c.getBoundingClientRect();
      PEN.strokes[PEN.strokes.length - 1].pts.push([e.clientX - r.left, e.clientY - r.top]);
      drawStrokes();
    };
    c.onpointerup = () => { PEN.drawing = false; };
    toast('القلم مفعّل — ارسمي فوق الآية');
  }
}

/* ===== الروابط والمساعدة ===== */
function copyStudentLink() {
  const url = joinURL(T.code);
  const done = () => toast('تم نسخ رابط التلاميذ ✅');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done).catch(() => showLinkModal(url));
  else showLinkModal(url);
}
function showLinkModal(url) {
  openModal('<h3>رابط التلاميذ</h3><p>انسخي الرابط وأرسليه في جروب الحلقة:</p><input type="text" readonly value="' + esc(url) + '" onclick="this.select()">' +
    '<p class="src">كود الغرفة: <b>' + esc(T.code) + '</b></p>');
}
function showQR() {
  const url = joinURL(T.code);
  const qr = 'https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=' + encodeURIComponent(url);
  openModal('<h3>كود QR للانضمام</h3><div class="center"><img src="' + qr + '" alt="QR" style="width:260px;max-width:100%;border-radius:16px;border:1px solid #eee"></div>' +
    '<p class="center">التلميذ يصوّر الكود بكاميرا الجوال، أو يفتح الرابط ويكتب كود الغرفة <b>' + esc(T.code) + '</b>.</p>' +
    '<p class="src center">' + esc(url) + '</p>');
}
function showHelp() {
  openModal('<h3>طريقة الاستخدام في جوجل ميت</h3><ol>' +
    '<li>افتحي السبورة على الكمبيوتر واضغطي <b>مشاركة الشاشة</b> في جوجل ميت واختاري نافذة السبورة.</li>' +
    '<li>أرسلي للتلاميذ رابط التلاميذ أو كود QR، وهم يفتحونه على الجوال بدون تسجيل، ويكتبون اسمهم وكود الغرفة <b>' + esc(T.code) + '</b>.</li>' +
    '<li>اختاري السورة والآية، واضغطي على أي كلمة لشرحها، واقرئي التفسير معهم.</li>' +
    '<li>اكتبي السؤال واختاري الخيارات، ثم اضغطي <b>اعرضي السؤال</b> — ستظهر إجاباتهم على الشاشة مباشرة.</li>' +
    '<li>وزّعي النجوم، واستخدمي المؤقت التحفيزي بين الأسئلة.</li></ol>' +
    '<p class="src">ملاحظة: التلاميذ لا يرون شاشة المعلمة؛ هم يرون السؤال والخيارات فقط على أجهزتهم.</p>');
}
function openModal(html) {
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = '<div class="box">' + html + '<div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn primary" type="button">تم</button></div></div>';
  m.addEventListener('click', (e) => { if (e.target === m || e.target.tagName === 'BUTTON') m.remove(); });
  document.body.appendChild(m);
}

/* ===== دروس التجويد الميسّرة ===== */
const TAJWEED_LESSONS = [
  { t: 'الغُنّة', d: 'صوت جميل يخرج من الأنف عند النون والميم المشددتين، بمقدار حركتين.', ex: 'إِنَّ — ثُمَّ', c: '#c2185b' },
  { t: 'القلقلة', d: 'اهتزاز خفيف في الصوت عند نطق حرف ساكن من حروف (قُطْبُ جَدٍّ).', ex: 'قُلْ — يَلِدْ — أَحَدٌ', c: '#e08b00' },
  { t: 'الإدغام بغنة', d: 'نُدخل النون الساكنة أو التنوين في الحرف التالي مع غنة، وحروفه (ي ن م و).', ex: 'مَن يَعْمَلْ', c: '#7b3fa0' },
  { t: 'الإدغام بغير غنة', d: 'نُدخل النون الساكنة أو التنوين في اللام أو الراء بغير غنة.', ex: 'مِن رَّبِّهِمْ', c: '#8e4fb5' },
  { t: 'الإقلاب', d: 'النون الساكنة أو التنوين تُقلب ميمًا مخفاة عند الباء مع غنة.', ex: 'أَنۢبِئْهُمْ — سَمِيعٌۢ بَصِيرٌ', c: '#e64a19' },
  { t: 'الإخفاء', d: 'ننطق النون الساكنة أو التنوين بين الإظهار والإدغام مع بقاء الغنة.', ex: 'مِن قَبْلِ — أَنْعَمْتَ', c: '#00897b' },
  { t: 'المد الطبيعي', d: 'نمدّ الصوت بمقدار حركتين عند حروف المد (ا و ي).', ex: 'قَالَ — يَقُولُ — قِيلَ', c: '#1565c0' },
  { t: 'المد الواجب المتصل', d: 'حرف المد وحرف الهمزة في كلمة واحدة، نمدّه ٤ أو ٥ حركات.', ex: 'جَآءَ — السَّمَآءِ', c: '#0d3f8f' },
  { t: 'المد اللازم', d: 'حرف المد بعده حرف ساكن أو مشدد، نمدّه ٦ حركات.', ex: 'الضَّآلِّينَ', c: '#0d3f8f' },
  { t: 'اللام الشمسية', d: 'تُكتب ولا تُنطق، والحرف الذي بعدها يكون مشددًا.', ex: 'الشَّمْسُ — الصَّمَدُ', c: '#9aa8a4' },
  { t: 'همزة الوصل', d: 'تُنطق في بداية الكلام وتسقط إذا وصلناها بما قبلها.', ex: 'ٱللَّهُ — ٱلْحَمْدُ', c: '#9aa8a4' }
];
function showTajweed() {
  const rows = TAJWEED_LESSONS.map((l) =>
    '<div style="border:2px solid var(--line);border-radius:16px;padding:10px 12px;margin-bottom:8px">' +
    '<div style="font-weight:800;color:' + l.c + ';font-size:16px">' + esc(l.t) + '</div>' +
    '<div style="font-size:14.5px;line-height:1.8">' + esc(l.d) + '</div>' +
    '<div style="font-family:\'Amiri Quran\',serif;font-size:20px;color:#8a7a4a;margin-top:4px">' + esc(l.ex) + '</div></div>').join('');
  openModal('<h3>دروس التجويد الميسّرة للأطفال</h3><p class="src">شرح مبسّط لأحكام التجويد، والأمثلة من القرآن الكريم. راجعي مع التلميذ الحكم ثم ابحثي عنه في الآية الملوّنة.</p>' + rows +
    '<p class="src">المرجع: tjwid.com/tajweed — quranweblearning.com/complete-tajweed-rules-beginners</p>');
}
