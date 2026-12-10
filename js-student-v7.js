/* ===== واجهة التلميذ ===== */
const S = { name: store.get('name', ''), code: (store.get('room', '') || ''), joined: false, room: null, state: null, answer: null, lastQid: 0, connected: false, celebrate: false };

function renderStudent(root, preCode) {
  if (window.AMAL_GATE) { window.AMAL_GATE.need = true; window.AMAL_GATE.ok = false; }
  root.innerHTML = `
  <div class="student">
    <div class="stu-head">
      <img src="${window.AMAL_LOGO}" alt="شعار أكاديمية أمل">
      <div style="font-weight:800;font-size:20px;line-height:1.2">أكاديمية أمل</div>
      <div style="font-size:10.5px;letter-spacing:1.4px;color:#6a817d;font-weight:700;direction:ltr">HOPE ACADEMY</div>
      <div style="font-size:11.5px;color:#6a817d;font-weight:700">المعلمة أمال محمد · خادمة القرآن</div>
      <div class="src">سبورة القرآن التفاعلية — أجب واكتب من جوالك</div>
      <button class="btn sm ghost" id="sMute" type="button">🔔</button>
    </div>
    <div class="card" id="joinCard">
      <h2><span class="em">🔑</span> ادخل إلى الحلقة</h2>
      <label class="lbl">اسمك</label>
      <input type="text" id="sName" value="${esc(S.name)}" placeholder="اكتب اسمك" autocomplete="name">
      <label class="lbl" style="margin-top:10px">كود الغرفة</label>
      <input type="number" id="sCode" inputmode="numeric" min="1000" max="9999" value="" placeholder="الكود من المعلمة" maxlength="4" style="font-size:22px;text-align:center;font-weight:800">
      <button class="btn primary" id="joinBtn" type="button" style="width:100%;margin-top:12px;font-size:17px;padding:12px">دخول</button>
      <div class="src" id="joinErr" style="color:#c0392b"></div>
      <div class="src" style="margin-top:10px;background:var(--mint-l);padding:8px 10px;border-radius:12px">🔒 اكتب اسمك الأول فقط. ما تكتبه أو ترسمه هنا يراه معلمك وباقي الحلقة، فلا تكتب رقم هاتف أو عنوان أو أي معلومة شخصية.</div>
    </div>
    <div class="card hidden" id="waitCard">
      <div class="center" style="padding:10px 0">
        <div style="font-size:44px">⏳</div>
        <div style="font-weight:800;font-size:17px;margin-top:6px">في انتظار المعلمة…</div>
        <div class="src">أهلاً <b id="wName"></b> — ابقَ في هذه الصفحة، سيظهر السؤال هنا تلقائيًا.</div>
        <div class="src" id="wNet" style="margin-top:8px">جارٍ الاتصال…</div>
      </div>
    </div>
    <div class="card hidden" id="qCard">
      <div class="row" style="justify-content:space-between;font-size:12.5px;color:var(--muted)">
        <span id="qSurah"></span><span class="big-stars" id="qStars"></span>
      </div>
      <div id="qAyah" style="font-family:'Amiri Quran',serif;font-size:19px;text-align:center;line-height:2;color:#8a7a4a;margin:4px 0 10px"></div>
      <div class="qtext" id="qText" style="font-size:19px"></div>
      <div class="opts" id="qOptsStu"></div>
      <div class="status" id="qStatus"></div>
    </div>
    <div class="card hidden" id="drawCard">
      <h2><span class="em">🖊️</span> لوحتي للمعلمة</h2>
      <div class="src">اكتب أو ارسم بإصبعك، وتظهر لوحتك عند المعلمة على طول.</div>
      <div class="wb-mini"><canvas id="sCv" width="660" height="560"></canvas></div>
      <div class="row" style="margin-top:8px;align-items:center">
        <span class="src">اللون</span>
        <button class="dot-btn on" data-c="#1f2d3a" style="--c:#1f2d3a" type="button"></button>
        <button class="dot-btn" data-c="#e0524b" style="--c:#e0524b" type="button"></button>
        <button class="dot-btn" data-c="#2fb59a" style="--c:#2fb59a" type="button"></button>
        <button class="dot-btn" data-c="#2f6fdb" style="--c:#2f6fdb" type="button"></button>
        <span class="spacer" style="flex:1"></span>
        <button class="btn sm" id="sUndo" type="button">↩︎</button>
        <button class="btn sm" id="sClear" type="button">مسح</button>
      </div>
      <input type="text" id="sTxt" placeholder="أو اكتب كلمة هنا (مثال: الصمد)">
      <button class="btn primary" id="sSend" type="button" style="width:100%;margin-top:8px">📤 أرسل لوحتي للمعلمة</button>
      <div class="status" id="sDrawSt"></div>
    </div>
    <div class="foot">النص القرآني والتفسير من Quran.com — التلاوة: مشاري العفاسي عبر EveryAyah.</div>
  </div>`;
  initStudent(preCode);
}

/* الاسم اللي بيتبعت على الشبكة: أول كلمة بس — والباقي بيفضل على جهاز التلميذ */
function wireName() {
  const s = String(S.name || '').trim();
  if (!s) return '';
  return s.split(/\s+/)[0].slice(0, 14);
}

function initStudent(preCode) {
  const joinBtn = qs('#joinBtn');
  const go = () => {
    const name = qs('#sName').value.trim();
    const rawCode = (qs('#sCode').value || '').trim();
    const code = (typeof validCode === 'function') ? validCode(rawCode) : (rawCode || null);
    if (!name) { qs('#joinErr').textContent = 'اكتب اسمك أولًا'; return; }
    if (!code) { qs('#joinErr').textContent = 'الكود مش صح — خُد الكود الحالي من المعلمة'; return; }
    S.name = name; S.code = code;
    if (window.AMAL_GATE) window.AMAL_GATE.ok = true;
    store.set('name', name); store.set('room', code);
    setURL({ role: 'student', room: code });
    joinRoom();
  };
  joinBtn.addEventListener('click', go);
  qs('#sCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  qs('#sName').addEventListener('keydown', (e) => { if (e.key === 'Enter') qs('#sCode').focus(); });
  qs('#sMute').textContent = SOUND ? '🔔' : '🔇';
  qs('#sMute').addEventListener('click', () => { setSound(!SOUND); qs('#sMute').textContent = SOUND ? '🔔' : '🔇'; if (SOUND) sndOk(); });
  /* مفيش دخول أوتوماتيك من لينك — الكود لازم يتكتب بإيد التلميذ */
}

function joinRoom() {
  qs('#joinCard').classList.add('hidden');
  qs('#waitCard').classList.remove('hidden');
  qs('#drawCard').classList.remove('hidden');
  initDraw();
  qs('#wName').textContent = S.name;
  S.joined = true;
  if (S.room && S.room.client) { try { S.room.client.end(true); } catch (e) {} }
  S.room = new Room(S.code, 'student', {
    name: wireName(),
    onStatus: (st, why) => {
      S.connected = st === 'on';
      const n = qs('#wNet'); if (n) n.textContent = st === 'on' ? 'متصل ✓' : (why || 'جارٍ إعادة الاتصال…');
      const n2 = qs('#qStatus');
      if (st === 'off' && n2) n2.textContent = 'انقطع الاتصال — انتظر لحظة';
    },
    onReady: () => {
      setInterval(() => { if (S.room && S.room.connected) S.room.publish(S.room.topic + 'hello', { name: wireName() }); }, 20000);
      setTimeout(() => { if (!S.state) qs('#wNet').textContent = 'متصل — في انتظار السؤال'; }, 1500);
    },
    onMessage: (kind, msg) => {
      if (kind === 'state') { applyState(msg); }
      else if (kind === 'res') { onResult(msg); }
    }
  });
  S.room.connect();
  try { S.room.sub(S.room.topic + 'res'); } catch (e) {}
}

function showResult(stat, ok, correctLabel) {
  if (!stat) return;
  stat.className = 'status res-' + (ok === true ? 'good' : (ok === false ? 'bad' : 'neutral'));
  stat.style.padding = '9px 12px';
  stat.style.borderRadius = '12px';
  stat.style.fontWeight = '700';
  const q = (S.state && S.state.q) || {};
  const why = q.why || '';
  const src = q.src || '';
  const extra = (why ? ' — ' + why : '') + (src ? ' | المصدر: ' + src : '');
  if (ok === true) {
    stat.style.background = '#e6f7ef';
    stat.style.color = '#0f7a55';
    stat.style.border = '1px solid #9fdfc4';
    stat.textContent = '✅ إجابة صحيحة! أحسنتَ 🎉' + extra;
  } else if (ok === false) {
    stat.style.background = '#fdeceb';
    stat.style.color = '#b3261e';
    stat.style.border = '1px solid #f3b8b3';
    stat.textContent = '❌ مش صح — حاول تاني' + (correctLabel ? ' | الإجابة الصحيحة: ' + correctLabel : '') + extra;
  } else {
    stat.style.background = '#eef2f4';
    stat.style.color = '#41525c';
    stat.style.border = '1px solid #d6dee3';
    stat.textContent = correctLabel ? 'الإجابة الصحيحة: ' + correctLabel : '';
  }
}

function onResult(msg) {
  if (!msg || msg.to !== wireName()) return;
  if (S.lastQid && msg.qid !== S.lastQid) return;
  S.result = msg;
  if (msg.ok === true) { if (window.sfxCorrect) window.sfxCorrect(); else sndWin(); confetti(46); try { if (window.quizFx) window.quizFx(true); } catch (e) {} }
  else { if (window.sfxWrong) window.sfxWrong(); else sndNo(); try { if (window.quizFx) window.quizFx(false); } catch (e) {} }
  if (S.state) applyState(S.state);
}

function applyState(st) {
  S.state = st;
  const prevQ = S.lastQid;
  if (st.q && st.q.id !== S.lastQid) { S.lastQid = st.q.id; S.answer = null; S.celebrate = false; S.result = null; }
  qs('#waitCard').classList.add('hidden');
  qs('#qCard').classList.remove('hidden');
  qs('#qSurah').textContent = st.surahName ? st.surahName + ' · الآية ' + arNum(st.ayahNum) : '';
  qs('#qSurah').style.display = st.surahName ? '' : 'none';
  qs('#qAyah').textContent = st.ayahText || '';
  const stars = (st.points && st.points[wireName()]) || 0;
  qs('#qStars').textContent = stars ? '⭐ ' + stars : '';
  if (!st.q) {
    if (qs('#qImg')) { qs('#qImg').removeAttribute('src'); qs('#qImg').style.display = 'none'; }
    qs('#qText').textContent = 'لا يوجد سؤال الآن — تابع مع المعلمة ✨';
    qs('#qOptsStu').innerHTML = '';
    qs('#qStatus').textContent = '';
    return;
  }
  let imgEl = qs('#qImg');
  if (!imgEl && qs('#qText') && qs('#qText').parentNode) {
    imgEl = document.createElement('img');
    imgEl.id = 'qImg';
    imgEl.alt = 'صورة السؤال';
    imgEl.style.cssText = 'width:100%;max-width:520px;border-radius:14px;display:block;margin:0 auto 10px;border:1px solid #e6d6b3;background:#fffdf5';
    qs('#qText').parentNode.insertBefore(imgEl, qs('#qText'));
  }
  if (imgEl) {
    if (st.q.img) { imgEl.src = st.q.img; imgEl.style.display = ''; }
    else { imgEl.removeAttribute('src'); imgEl.style.display = 'none'; }
  }
  qs('#qText').textContent = st.q.text;
  const box = qs('#qOptsStu');
  box.innerHTML = st.q.options.map((o, i) => {
    let cls = 'opt';
    if (S.answer === i) cls += ' sel';
    if (st.q.reveal) {
      if (i === st.q.correct) cls += ' right';
      else if (S.answer === i) cls += ' bad';
    } else if (S.result) {
      if (i === S.answer) cls += S.result.ok ? ' right' : ' bad';
      else if (!S.result.ok && o.label === S.result.correctLabel) cls += ' right';
    }
    return '<button class="' + cls + '" data-i="' + i + '" type="button"><span class="tag">' + esc(o.k) + '</span><span>' + esc(o.label) + '</span></button>';
  }).join('');
  box.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => {
    if (st.q.reveal || S.result) return;
    S.answer = +b.dataset.i;
    sendAnswer(st.q.id, S.answer);
    applyState(S.state);
  }));
  const stat = qs('#qStatus');
  if (S.result && !st.q.reveal) {
    showResult(stat, S.result.ok === true, S.result.correctLabel || '');
    return;
  }
  if (st.q.reveal) {
    if (S.answer === st.q.correct) {
      showResult(stat, true, '');
      if (!S.celebrate) { S.celebrate = true; if (window.sfxCorrect) window.sfxCorrect(); else sndWin(); confetti(46); try { if (window.quizFx) window.quizFx(true); } catch (e) {} }
    } else if (S.answer == null) {
      showResult(stat, null, (st.q.options[st.q.correct] || {}).label || '');
    } else {
      showResult(stat, false, (st.q.options[st.q.correct] || {}).label || '');
      if (!S.celebrate) { S.celebrate = true; if (window.sfxWrong) window.sfxWrong(); else sndNo(); try { if (window.quizFx) window.quizFx(false); } catch (e) {} }
    }
  } else if (S.answer != null) {
    stat.className = 'status';
    stat.style.background = '';
    stat.style.border = '';
    stat.style.color = '';
    stat.style.padding = '';
    stat.style.fontWeight = '';
    stat.textContent = 'تم إرسال إجابتك ✓ (انتظر النتيجة)';
  } else {
    stat.textContent = 'اختر إجابتك من الخيارات';
  }
}

function sendAnswer(qid, choice) {
  if (!S.room) return;
  S.room.publish(S.room.topic + 'answer', { name: wireName(), qid, choice, ts: Date.now() });
  beep(720, 0.07);
}


/* ===== لوحة التلميذ ===== */
function initDraw() {
  const cv = qs('#sCv'); if (!cv) return;
  const ctx = cv.getContext('2d');
  let color = '#1f2d3a', drawing = false, timer = null;
  const undoStack = [];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pos = (e) => {
    const r = cv.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    return { x: (t.clientX - r.left) * (cv.width / r.width), y: (t.clientY - r.top) * (cv.height / r.height) };
  };
  const snap = () => { try { undoStack.push(cv.toDataURL()); if (undoStack.length > 12) undoStack.shift(); } catch (e) {} };
  const down = (e) => { e.preventDefault(); snap(); drawing = true; const p = pos(e); ctx.strokeStyle = color; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(p.x, p.y); };
  const move = (e) => { if (!drawing) return; e.preventDefault(); const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
  const up = () => { if (!drawing) return; drawing = false; queueSend(); };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  cv.addEventListener('touchstart', down, { passive: false });
  cv.addEventListener('touchmove', move, { passive: false });
  cv.addEventListener('touchend', up);
  qsa('.dot-btn', qs('#drawCard')).forEach((b) => b.addEventListener('click', () => {
    qsa('.dot-btn', qs('#drawCard')).forEach((x) => x.classList.remove('on'));
    b.classList.add('on'); color = b.dataset.c;
  }));
  qs('#sUndo').addEventListener('click', () => {
    const d = undoStack.pop(); if (!d) return;
    const im = new Image(); im.onload = () => { ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(im, 0, 0); queueSend(); }; im.src = d;
  });
  qs('#sClear').addEventListener('click', () => { snap(); ctx.clearRect(0, 0, cv.width, cv.height); sendBoard(); });
  qs('#sSend').addEventListener('click', sendBoard);
  qs('#sTxt').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendBoard(); });
  function queueSend() { clearTimeout(timer); timer = setTimeout(sendBoard, 900); }
  function sendBoard() {
    if (!S.room || !S.room.connected) { qs('#sDrawSt').textContent = 'لا يوجد اتصال الآن…'; return; }
    let img = '';
    try { img = cv.toDataURL('image/png'); } catch (e) {}
    S.room.publish(S.room.topic + 'draw', { name: wireName(), img, text: (qs('#sTxt').value || '').trim(), ts: Date.now() });
    qs('#sDrawSt').textContent = 'وصلت للمعلمة ✓';
    beep(700, 0.07, 'sine', 0.12);
  }
}
