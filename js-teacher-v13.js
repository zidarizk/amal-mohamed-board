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
    <div class="brand"><img src="${window.AMAL_LOGO}" alt="شعار أكاديمية أمل"><div><div style="font-weight:800;font-size:18px;line-height:1.2">أكاديمية أمل</div><small style="display:block;font-size:10.5px;color:#6a817d;font-weight:700;letter-spacing:1.4px;direction:ltr;text-align:right">HOPE ACADEMY</small><div style="font-size:11.5px;font-weight:700;color:#6a817d;line-height:1.35">المعلمة أمال محمد · خادمة القرآن</div></div></div>
    <div class="spacer"></div>
    <div class="chip"><span class="dot" id="netdot"></span> كود الغرفة <b id="roomcode">----</b>
      <button class="btn sm ghost" id="copyLink" type="button">نسخ رابط التلاميذ</button>
      <button class="btn sm ghost" id="qrBtn" type="button">كود QR</button>
      <button class="btn sm ghost" id="copyCode" type="button">نسخ الكود</button>
      <span id="codeTimer" style="font-size:12px;font-weight:700;color:#6a817d"></span>
    </div>
    <button class="btn sm ghost" id="quizBtn" type="button" style="display:none">المسابقات</button>
    <div class="tools">
      <button class="btn sm ghost" id="toolsBtn" type="button">الأدوات</button>
      <div class="tools-menu" id="toolsMenu">
        <button class="btn sm ghost" id="wbBtn" type="button">اللوحة البيضاء</button>
        <button class="btn sm ghost" id="muteBtn" type="button">الصوت</button>
        <button class="btn sm ghost" id="helpBtn" type="button">طريقة الاستخدام</button>
      </div>
    </div>
  </div></div>
  <div class="wrap">
    <div class="grid">
      <div style="display:flex;flex-direction:column;gap:12px">
        <div class="card">
          <div class="row" id="qvTabs" style="gap:8px;flex-wrap:wrap">
            <button class="btn sm primary" type="button" data-view="pages" id="qvTabPages">📖 صفحات المصحف</button>
            <button class="btn sm" type="button" data-view="text" id="qvTabText">✍️ النص والتجويد</button>
          </div>
          <div id="qvRoot" style="margin-top:10px"></div>
          <div id="textWrap" style="display:none">
          <div class="row" style="justify-content:space-between">
            <div class="row">
              <select id="surahSel" title="اختر السورة">${opts}</select>
              <button class="btn sm" id="surahIdxBtn" type="button">فهرس السور</button>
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
          <div class="tj-note">الضغط على أي كلمة يظهر شرحها، وعلى أي آية يفتح تفسيرها.</div>
          </div>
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
              <div class="timer-msg" id="tMsg">اختيار المدة ثم البدء</div>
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

        <div class="card" id="qCard" style="display:none">
          <h2><span class="em">❓</span> سؤال للتلاميذ</h2>
          <div id="qBuilder">
            <div id="qBank" style="margin-bottom:10px;padding:10px;border:1px dashed var(--line);border-radius:12px">
              <div class="row" style="gap:8px;flex-wrap:wrap">
                <label class="lbl" style="margin:0">البنك
                  <select id="bankSel" style="width:auto"><option value="tajweed">التجويد (200 سؤال)</option><option value="quran">القرآن (200 سؤال)</option></select>
                </label>
                <label class="lbl" style="margin:0">النوع
                  <select id="bankType" style="width:auto"></select>
                </label>
              </div>
              <div class="row" style="margin-top:8px">
                <button class="btn primary sm" id="bankAsk" type="button">إرسال سؤال من البنك</button>
                <button class="btn sm ghost" id="bankNext" type="button">السؤال التالي ➡</button>
              </div>
              <div class="row" style="margin-top:8px;align-items:center">
                <button class="btn sm" id="picMenuBtn" type="button">🖼️ أسئلة السور</button>
              </div>
              <div id="picPanel" style="display:none;margin-top:8px;border:1px solid #e6d6b3;border-radius:14px;padding:10px;background:#fffdf5">
                <div style="font-size:13px;font-weight:700;color:#0f766e;margin-bottom:6px">اختَر السورة</div>
                <div id="picSurahList" style="max-height:150px;overflow:auto;display:flex;flex-wrap:wrap;gap:6px"></div>
                <div id="picQHead" style="font-size:13px;font-weight:700;color:#0f766e;margin:10px 0 6px;display:none">أسئلة السورة</div>
                <div id="picQList" style="max-height:240px;overflow:auto;display:none"></div>
              </div>
            </div>
            <input type="text" id="qText" placeholder="نص السؤال… مثال: ما معنى (الصمد)؟">
            <div id="qOpts" style="margin-top:8px"></div>
            <div class="row" style="margin-top:6px">
              <button class="btn sm ghost" id="addOpt" type="button">+ خيار</button>
              <label class="lbl" style="margin:0;display:flex;align-items:center;gap:6px">الإجابة الصحيحة
                <select id="qCorrect" style="width:auto"></select>
              </label>
            </div>
            <div class="row" style="margin-top:10px">
              <button class="btn primary" id="askBtn" type="button">عرض السؤال على التلاميذ</button>
            </div>
          </div>
          <div id="qLive" style="display:none">
            <div class="qtext" id="qLiveText"></div>
            <div class="src" id="qLiveSrc"></div>
            <div class="bars" id="qBars"></div>
            <div class="row" style="margin-top:10px">
              <button class="btn primary sm" id="revealBtn" type="button">أظهر الإجابة الصحيحة</button>
              <button class="btn sm" id="clearQ" type="button">سؤال جديد</button>
              <button class="btn sm ghost" id="qNextLive" type="button">السؤال التالي ➡</button>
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
          <div class="stu-list" id="stuList"><div class="qempty">لم ينضم أحد بعد — الكود أو رابط التلاميذ للانضمام.</div></div>
          <div class="row" style="margin-top:10px">
            <button class="btn sm" id="pickBtn" type="button">اختيار تلميذ عشوائي</button>
            <button class="btn sm" id="starAll" type="button">نجمة للجميع</button>
            <button class="btn sm ghost" id="joinLink2" type="button">رابط التلاميذ</button>
          </div>
        </div>
      </div>
    </div>
    <div class="foot">
      النص القرآني والتفسير من <a href="https://quran.com" target="_blank" rel="noopener">Quran.com API</a> — التفسير الميسر (مجمع الملك فهد) وتفسير السعدي.
      صفحات المصحف: مصحف المدينة النبوية (٦٠٤ صفحة). التلاوة: الحصري (المصحف المجوَّد) والمنشاوي ومشاري راشد العفاسي عبر <a href="https://everyayah.com" target="_blank" rel="noopener">EveryAyah</a>.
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

function pubAll(kind, obj, retain) {
  if (!T.room) return;
  T.room.publish(T.room.topic + kind, obj, retain);
  (T.oldRooms || []).forEach(function (r) { if (r.client) r.publish(r.topic + kind, obj, retain); });
}

function showCodeTimer() {
  var el = document.getElementById('codeTimer');
  if (!el || typeof roomCodeInfo !== 'function') return;
  var info = roomCodeInfo();
  var d = new Date(info.nextAt);
  var hh = d.getHours(), mm = d.getMinutes();
  var ap = hh < 12 ? 'ص' : 'م';
  var h12 = hh % 12; if (h12 === 0) h12 = 12;
  el.textContent = 'الكود شغّال لحد ' + h12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap;
}

function initTeacher() {
  /* الكود بيتحسب من الوقت — مفيش كود محفوظ ومفيش كود تختاره المعلمة */
  T.code = makeCode();
  qs('#roomcode').textContent = T.code;
  showCodeTimer();
  setInterval(function () {
    var info = roomCodeInfo();
    showCodeTimer();
    if (info.code !== T.code) {
      T.code = info.code;
      qs('#roomcode').textContent = T.code;
      /* الغرفة القديمة تفضل شغالة ٤٥ دقيقة عشان التلاميذ اللي جوّاها ميتقطعوش */
      var oldRoom = T.room;
      T.oldRooms = T.oldRooms || [];
      if (oldRoom && oldRoom.client) {
        T.oldRooms.push(oldRoom);
        setTimeout(function () {
          try { oldRoom.client.end(true); } catch (e) {}
          T.oldRooms = (T.oldRooms || []).filter(function (r) { return r !== oldRoom; });
        }, 45 * 60 * 1000);
      }
      T.room = new Room(T.code, 'teacher', oldRoom ? oldRoom.h : undefined); T.room.connect();
      toast('الكود اتغيّر: ' + T.code + ' — قوله للتلاميذ');
    }
  }, 15000);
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
        try {
          pubAll('res', { to: msg.name, qid: T.question.id, ok: (msg.choice === T.correct), correctLabel: (T.question.options[T.correct] || {}).label || '', ts: Date.now() });
        } catch (e) {}
        beep(880, 0.06, 'sine', 0.08);
        renderBars(); renderStudents();
      }
    }
  });
  T.room.connect();
  setInterval(() => { if (T.connected) publishState(); }, 15000);

  /* --- التنقل والسورة --- */
  qs('#surahIdxBtn').addEventListener('click', () => {
    if (!window.QuranSurahPicker) return;
    window.QuranSurahPicker(function (n) {
      var sel = qs('#surahSel');
      if (!sel) return;
      sel.value = String(n);
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }, T.surah);
  });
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
    toast(T.blankMode ? 'وضع إخفاء الكلمات: الضغط على الكلمة يكشفها' : 'عرض عادي');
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
  qs('#tReset').addEventListener('click', () => { clearInterval(T.timer); T.timerTotal = 0; T.timerPaused = false; drawRing(1); qs('#tMin').textContent = '00:00'; qs('#tLabel').textContent = 'جاهز'; qs('#tMsg').textContent = 'اختيار المدة ثم البدء'; });

  /* --- السؤال --- */
  qs('#addOpt').addEventListener('click', () => { if (qsa('#qOpts .opt-input').length < 4) { renderQOpts(qsa('#qOpts input').map((i) => i.value)); } });
  qs('#askBtn').addEventListener('click', askQuestion);
  /* --- بنك الأسئلة (400 سؤال) --- */
  const QTYPE = { last:'آخر آية', next:'الآية التالية', complete:'إكمال الآية', count:'عدد الآيات', which:'أي سورة', place:'مكية/مدنية', first:'أول آية', fixed:'ثابت', rule:'حكم', ap:'أحكام', letters:'حروف', odd:'شاذ', meem:'الميم' };
  function fillBankTypes() {
    const sel = qs('#bankType'); if (!sel) return;
    const arr = (window.QUIZ_DATA && QUIZ_DATA[bankCat()]) || [];
    const kinds = [];
    arr.forEach((q) => { if (kinds.indexOf(q.k) < 0) kinds.push(q.k); });
    sel.innerHTML = '<option value="">كل الأنواع</option>' + kinds.map((k) => '<option value="' + k + '">' + (QTYPE[k] || k) + '</option>').join('');
  }
  function bankCat() { const e = qs('#bankSel'); return e ? e.value : 'tajweed'; }
  function bankPool() {
    const arr = (window.QUIZ_DATA && QUIZ_DATA[bankCat()]) || [];
    const t = qs('#bankType') ? qs('#bankType').value : '';
    return t ? arr.filter((q) => q.k === t) : arr;
  }
  function sendBankQuestion() {
    const pool = bankPool();
    if (!pool.length) return toast('مفيش أسئلة في الاختيار ده');
    const q = pool[Math.floor(Math.random() * pool.length)];
    T.qid++;
    T.question = { id: T.qid, bank: true, text: q.q, options: q.opts.map((label, i) => ({ k: LETTERS[i], label })), src: q.src || '', kind: q.k || '', why: q.why || '' };
    T.correct = q.a; T.reveal = false; T.answers = {};
    qs('#qBuilder').style.display = 'none';
    qs('#qLive').style.display = '';
    qs('#qLiveText').textContent = q.q;
    if (qs('#qLiveSrc')) qs('#qLiveSrc').textContent = 'المصدر: ' + (q.src || '');
    publishState(); renderBars();
    toast('ظهر السؤال على أجهزة التلاميذ 📱');
  }
  function picSets() { return (window.PIC_SETS && window.PIC_SETS.sets) || []; }
  let picSetId = null;
  function fillPicMenu() {
    const box = qs('#picSurahList'); if (!box) return;
    const sets = picSets();
    if (!sets.length) { box.innerHTML = '<div class="qempty">لا توجد أسئلة سور مضافة</div>'; return; }
    box.innerHTML = sets.map((s) => '<button class="btn sm ghost" type="button" data-set="' + s.id + '" style="margin:2px">' + esc(s.name) + ' <span style="opacity:.55;font-size:11px">(' + s.questions.length + ')</span></button>').join('');
    box.querySelectorAll('button[data-set]').forEach((b) => b.addEventListener('click', () => showPicQuestions(b.getAttribute('data-set'))));
  }
  function showPicQuestions(setId) {
    picSetId = setId;
    const set = picSets().filter((s) => s.id === setId)[0]; if (!set) return;
    const head = qs('#picQHead'), list = qs('#picQList');
    if (head) { head.style.display = ''; head.textContent = 'أسئلة سورة ' + set.name + ' — اختَر سؤالًا لإرساله'; }
    if (list) {
      list.style.display = '';
      list.innerHTML = set.questions.map((q, i) => '<button class="btn sm ghost" type="button" data-qi="' + i + '" style="display:block;width:100%;text-align:right;margin:4px 0">' + esc(q.q) + (q.ref ? ' <span style="opacity:.55;font-size:11px">— ' + esc(q.ref) + '</span>' : '') + '</button>').join('');
      list.querySelectorAll('button[data-qi]').forEach((b) => b.addEventListener('click', () => sendPicAt(setId, +b.getAttribute('data-qi'))));
    }
  }
  function sendPicQuestion() {
    const sets = picSets(); if (!sets.length) return toast('لا توجد أسئلة سور مضافة');
    const set = sets.filter((s) => s.id === picSetId)[0] || sets[0];
    const pool = set.questions || []; if (!pool.length) return toast('لا توجد أسئلة في هذه السورة');
    T.picIdx = ((T.picIdx == null ? -1 : T.picIdx) + 1) % pool.length;
    sendPicAt(set.id, T.picIdx);
  }
  function sendPicAt(setId, idx) {
    const set = picSets().filter((s) => s.id === setId)[0]; if (!set) return;
    const q = set.questions[idx]; if (!q) return;
    picSetId = setId; T.picIdx = idx;
    T.qid++;
    T.question = { id: T.qid, bank: true, pic: true, img: set.img, text: q.q,
                   options: q.opts.map((label, i) => ({ k: LETTERS[i], label })),
                   src: set.source || '', why: q.why || '', ref: q.ref || '' };
    T.correct = q.correct; T.reveal = false; T.answers = {};
    qs('#qBuilder').style.display = 'none';
    qs('#qLive').style.display = '';
    qs('#qLiveText').textContent = q.q;
    if (qs('#qLiveSrc')) qs('#qLiveSrc').textContent = 'المصدر: ' + (q.ref ? q.ref + ' — ' : '') + (set.source || '');
    publishState(); renderBars();
    toast('ظهر السؤال على أجهزة التلاميذ 📱');
  }
  if (qs('#bankSel')) { fillBankTypes(); qs('#bankSel').addEventListener('change', fillBankTypes); }
  if (qs('#bankAsk')) qs('#bankAsk').addEventListener('click', sendBankQuestion);
  if (qs('#picMenuBtn')) {
    fillPicMenu();
    qs('#picMenuBtn').addEventListener('click', () => {
      const p = qs('#picPanel'); if (!p) return;
      p.style.display = (p.style.display === 'none' || !p.style.display) ? 'block' : 'none';
    });
  }
  if (qs('#bankNext')) qs('#bankNext').addEventListener('click', sendBankQuestion);
  if (qs('#qNextLive')) qs('#qNextLive').addEventListener('click', () => { if (T.question && T.question.pic) sendPicQuestion(); else if (T.question && T.question.bank) sendBankQuestion(); else toast('ده سؤال مكتوب يدويًا — اضغط «سؤال جديد»'); });
  qs('#revealBtn').addEventListener('click', () => {
    if (!T.question) return;
    T.reveal = true; if (!T.question.bank) T.correct = +qs('#qCorrect').value;
    publishState(); renderBars(); if (window.sfxCelebrate) window.sfxCelebrate(); else sndWin(); confetti(50);
    toast('تم إظهار الإجابة الصحيحة');
  });
  qs('#clearQ').addEventListener('click', () => {
    T.question = null; T.reveal = false; T.answers = {};
    qs('#qLive').style.display = 'none'; qs('#qBuilder').style.display = ''; if (qs('#qLiveSrc')) qs('#qLiveSrc').textContent = '';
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
  qs('#copyCode').addEventListener('click', () => {
    var txt = String(T.code);
    var done = function () { toast('الكود اتنسخ: ' + txt); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { window.prompt('الكود:', txt); });
    else window.prompt('الكود:', txt);
  });
  qs('#helpBtn').addEventListener('click', showHelp);
  qs('#muteBtn').addEventListener('click', () => { setSound(!SOUND); qs('#muteBtn').textContent = soundLabel(); if (SOUND) sndOk(); if (typeof updateSoundHint === 'function') updateSoundHint(); });
  qs('#muteBtn').textContent = soundLabel();
  qs('#quizBtn').addEventListener('click', () => window.openQuiz && window.openQuiz());
  const toolsBtn = qs('#toolsBtn'), toolsMenu = qs('#toolsMenu');
  if (toolsBtn && toolsMenu) {
    toolsBtn.addEventListener('click', (e) => { e.stopPropagation(); toolsMenu.classList.toggle('on'); });
    document.addEventListener('click', (e) => { if (!toolsMenu.contains(e.target) && e.target !== toolsBtn) toolsMenu.classList.remove('on'); });
    toolsMenu.addEventListener('click', () => toolsMenu.classList.remove('on'));
  }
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
function updateSoundHint() {
  let el = qs('#tSoundHint');
  if (!el) {
    const anchor = qs('#tMsg');
    if (!anchor) return;
    el = document.createElement('div');
    el.id = 'tSoundHint';
    el.style.cssText = 'margin-top:6px;font-size:12px;line-height:1.5;opacity:.85;font-weight:600';
    anchor.parentNode.appendChild(el);
  }
  el.textContent = SOUND ? '🔔 الصوت شغال — «تك تك» كل ثانية أول ٣٠ ثانية، وجرس عند الصفر' : '🔇 الصوت مقفول — زر الصوت يشغّل التك تك';
  el.style.color = SOUND ? '#0f766e' : '#b45309';
}
const T_MSGS = ['ما شاء الله 🌟', 'باقي القليل 💪', 'الآية أمامك ✨', 'الله يحفظك 🌸', 'نفس عميق ثم نكمل 🫧'];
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
  updateSoundHint();
  startTicker();
}
function fmt(sec) { const m = Math.floor(sec / 60), s = Math.floor(sec % 60); return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); }
function startTicker() {
  clearInterval(T.timer);
  let lastMsg = 0, lastTickSec = -1;
  T.timer = setInterval(() => {
    if (T.timerPaused) return;
    const left = Math.max(0, T.timerEnd - Date.now());
    const frac = T.timerTotal ? left / T.timerTotal : 0;
    qs('#tMin').textContent = fmt(left / 1000);
    drawRing(frac);
    const secLeft = Math.ceil(left / 1000);
    const elapsed = Math.max(0, T.timerTotal - left);
    if (elapsed < 30000 && left > 0 && secLeft !== lastTickSec) {
      lastTickSec = secLeft;
      if (window.sfxTick) window.sfxTick(); else sndTick();
    }
    const idx = Math.floor((T.timerTotal - left) / 15000) % T_MSGS.length;
    if (idx !== lastMsg) { lastMsg = idx; qs('#tMsg').textContent = T_MSGS[idx]; }
    if (left <= 0) {
      clearInterval(T.timer); T.timerTotal = 0;
      qs('#tLabel').textContent = 'انتهى'; qs('#tMsg').textContent = 'انتهى الوقت! جاهزة للإجابة؟';
      if (window.sfxChime) window.sfxChime(); else sndTimer(); confetti(40);
    }
  }, 250);
}

/* ===== السؤال ===== */
const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];
const QRULE = {
  letters: 'حروف الإدغام بغنة: ي ن م و — وبغير غنة: ل ر — والإخفاء: ص ذ ث ك ج ش ق س د ط ز ف ت ض ظ — والإظهار: ء ه ع ح غ خ — والإقلاب: ب.',
  meem: 'أحكام الميم الساكنة: الإخفاء الشفوي قبل ب، الإدغام الشفوي قبل م، والإظهار الشفوي قبل بقية الحروف.',
  count: 'المد الطبيعي حركتان، والمد الفرعي يزيد لسبب من همز أو سكون.',
  odd: 'الشاذ هو ما خالف القاعدة المشهورة، ويُروى بسند ضعيف أو شاذ.',
  fixed: 'الأحكام الثابتة في التجويد: الإظهار والإدغام والإقلاب والإخفاء، والمدود، وأحكام النون والميم.',
  rule: 'القاعدة: لكل حكم من أحكام التجويد تعريف وحروف وشروط محددة.',
  ap: 'أحكام الوقف والابتداء تتبع معنى الآية وسياقها.'
};
function qWhy(q) { return (q && q.why) || ''; }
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
  if (!text) return toast('السؤال مطلوب أولًا');
  if (opts.length < 2) return toast('مطلوب خياران على الأقل');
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
      '<div class="names">' + esc(who[i].map((n) => n + (i === T.correct ? ' ✓' : ' ✗')).join('، ')) + '</div></div>';
  }).join('');
  if (T.reveal && T.correct != null && T.question.options[T.correct]) {
    const okLabel = T.question.options[T.correct].label;
    const why = qWhy(T.question);
    box.innerHTML = '<div style="margin:2px 0 10px;padding:12px 14px;border:2px solid #9fdfc4;background:#e9f9f1;border-radius:14px;text-align:right;line-height:1.9">' +
      '<div style="font-size:17px;font-weight:800;color:#0f7a55">الإجابة الصحيحة: ' + esc(T.question.options[T.correct].k + ') ' + okLabel) + '</div>' +
      (why ? '<div style="font-size:14.5px;color:#1d3b33;margin-top:6px">لماذا: ' + esc(why) + '</div>' : '') +
      (T.question.src ? '<div style="font-size:12.5px;color:#5b7a72;margin-top:4px">المصدر: ' + esc(T.question.src) + '</div>' : '') +
      '</div>' + box.innerHTML;
  }
  qs('#qCount').textContent = total ? 'أجاب ' + total + ' من ' + T.names.length + ' تلميذ' : 'لم يجب أحد بعد…';
  qs('#revealBtn').disabled = !total;
}
function publishState() {
  if (!T.room || !T.room.connected) return;
  const s = curSurah(), v = curVerse();
  pubAll('state', {
    ts: Date.now(), teacher: true,
    surah: (T.question && T.question.bank) ? null : (s ? s.n : null), surahName: (T.question && T.question.bank) ? '' : (s ? s.name : ''), ayahNum: (T.question && T.question.bank) ? 0 : (v ? v.n : 0), ayahText: (T.question && T.question.bank) ? '' : (v ? v.text : ''),
    q: T.question ? { id: T.question.id, text: T.question.text, img: T.question.img || null, options: T.question.options, reveal: T.reveal, correct: T.reveal ? T.correct : null, src: T.question.src || '', why: qWhy(T.question) } : null,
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
  if (!T.names.length) { box.innerHTML = '<div class="qempty">لم ينضم أحد بعد — الكود أو رابط التلاميذ للانضمام.</div>'; return; }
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
  const done = () => toast('تم نسخ رابط التلاميذ');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done).catch(() => showLinkModal(url));
  else showLinkModal(url);
}
function showLinkModal(url) {
  openModal('<h3>رابط التلاميذ</h3><p>الرابط يُنسخ ويُرسل في جروب الحلقة:</p><input type="text" readonly value="' + esc(url) + '" onclick="this.select()">' +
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
  openModal('<h3>طريقة الاستخدام</h3><ol>' +
    '<li>السبورة تُفتح على الكمبيوتر، ثم <b>مشاركة الشاشة</b> في جوجل ميت مع اختيار نافذة السبورة.</li>' +
    '<li>رابط التلاميذ أو كود QR يُرسل للتلاميذ، وهم يفتحونه على الجوال بدون تسجيل ويكتبون اسمهم وكود الغرفة <b>' + esc(T.code) + '</b>.</li>' +
    '<li>اختيار السورة والآية، والضغط على أي كلمة يظهر شرحها، ثم قراءة التفسير معهم.</li>' +
    '<li>كتابة السؤال واختيار الخيارات، ثم <b>عرض السؤال</b> — تظهر الإجابات على الشاشة مباشرة.</li>' +
    '<li>توزيع النجوم، واستخدام المؤقت التحفيزي بين الأسئلة.</li></ol>' +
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
