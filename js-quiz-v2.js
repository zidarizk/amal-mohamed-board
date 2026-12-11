/* ===== المسابقات واللوحة البيضاء ===== */
(function () {
  const QD = window.QUIZ_DATA || { quran: [], tajweed: [] };
  let ovl = null, body = null, titleEl = null;

  function ensure() {
    if (ovl) return;
    ovl = document.createElement('div');
    ovl.id = 'ovl';
    ovl.className = 'ovl';
    ovl.innerHTML = '<div class="ovl-box"><div class="ovl-bar">' +
      '<b id="ovlTitle">المسابقات</b>' +
      '<span class="grow"></span>' +
      '<button class="btn sm ghost" id="ovlClose" type="button">✖ إغلاق</button>' +
      '</div><div id="ovlBody" class="ovl-body"></div></div>';
    document.body.appendChild(ovl);
    body = ovl.querySelector('#ovlBody');
    titleEl = ovl.querySelector('#ovlTitle');
    ovl.querySelector('#ovlClose').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  function open(t) { ensure(); titleEl.textContent = t; ovl.classList.add('on'); document.body.classList.add('no-scroll'); }
  function close() { if (!ovl) return; ovl.classList.remove('on'); document.body.classList.remove('no-scroll'); }

  /* ---------------- whiteboard ---------------- */
  let wbState = null;
  function openWhiteboard() {
    open('🖊️ اللوحة البيضاء');
    body.innerHTML = `
      <div class="wb">
        <div class="wb-tools">
          <span class="wb-lbl">🎨 اللون</span>
          <button class="dot-btn on" data-c="#1f2d3a" style="--c:#1f2d3a" type="button" title="أسود"></button>
          <button class="dot-btn" data-c="#e0524b" style="--c:#e0524b" type="button" title="أحمر"></button>
          <button class="dot-btn" data-c="#2fb59a" style="--c:#2fb59a" type="button" title="أخضر"></button>
          <button class="dot-btn" data-c="#2f6fdb" style="--c:#2f6fdb" type="button" title="أزرق"></button>
          <button class="dot-btn" data-c="#e2a400" style="--c:#e2a400" type="button" title="ذهبي"></button>
          <span class="grow"></span>
          <button class="btn sm" id="wbErase" type="button">🧽 ممحاة</button>
          <button class="btn sm" id="wbUndo" type="button">↩︎ تراجع</button>
          <button class="btn sm" id="wbClear" type="button">🗑️ مسح الكل</button>
        </div>
        <div class="wb-type">
          <input id="wbText" type="text" placeholder="اكتب نصًا هنا ثم اضغط «أضف على اللوحة» (مثال: كلمة اليوم، اسم التلميذ، ملاحظة)">
          <button class="btn sm primary" id="wbAdd" type="button">➕ أضف على اللوحة</button>
          <button class="btn sm" id="wbTypeClear" type="button">مسح النصوص</button>
        </div>
        <div class="wb-wrap" id="wbWrap">
          <canvas id="wbCanvas"></canvas>
          <div class="wb-texts" id="wbTexts"></div>
        </div>
      </div>`;
    const wrap = body.querySelector('#wbWrap');
    const cv = body.querySelector('#wbCanvas');
    const texts = body.querySelector('#wbTexts');
    const ctx = cv.getContext('2d');
    let color = '#1f2d3a', drawing = false, last = null, erase = false;
    const strokes = [];

    function fit() {
      const r = wrap.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      cv.width = Math.max(1, Math.round(r.width * dpr));
      cv.height = Math.max(1, Math.round(r.height * dpr));
      cv.style.width = r.width + 'px';
      cv.style.height = r.height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      redraw();
    }
    function redraw() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      strokes.forEach((s) => {
        ctx.strokeStyle = s.color; ctx.lineWidth = s.w;
        ctx.beginPath();
        s.pts.forEach((p, i) => { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
        ctx.stroke();
      });
    }
    function pos(e) {
      const r = cv.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    }
    function start(e) {
      e.preventDefault(); drawing = true; last = pos(e);
      strokes.push({ color: erase ? '#ffffff' : color, w: erase ? 26 : 3.2, pts: [last] });
      redraw();
    }
    function move(e) {
      if (!drawing) return;
      e.preventDefault();
      const p = pos(e);
      const s = strokes[strokes.length - 1];
      s.pts.push(p); last = p;
      ctx.strokeStyle = s.color; ctx.lineWidth = s.w;
      ctx.beginPath(); ctx.moveTo(s.pts[s.pts.length - 2].x, s.pts[s.pts.length - 2].y); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    function end() { drawing = false; }

    cv.addEventListener('pointerdown', start);
    cv.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    cv.addEventListener('touchstart', start, { passive: false });
    cv.addEventListener('touchmove', move, { passive: false });
    cv.addEventListener('touchend', end);

    body.querySelectorAll('.dot-btn').forEach((b) => b.addEventListener('click', () => {
      body.querySelectorAll('.dot-btn').forEach((x) => x.classList.remove('on'));
      b.classList.add('on'); color = b.dataset.c; erase = false;
      body.querySelector('#wbErase').classList.remove('primary');
    }));
    body.querySelector('#wbErase').addEventListener('click', (e) => {
      erase = !erase; e.currentTarget.classList.toggle('primary', erase);
    });
    body.querySelector('#wbUndo').addEventListener('click', () => { strokes.pop(); redraw(); });
    body.querySelector('#wbClear').addEventListener('click', () => { strokes.length = 0; redraw(); });
    body.querySelector('#wbAdd').addEventListener('click', addText);
    body.querySelector('#wbText').addEventListener('keydown', (e) => { if (e.key === 'Enter') addText(); });
    function addText() {
      const inp = body.querySelector('#wbText');
      const v = (inp.value || '').trim(); if (!v) return;
      const d = document.createElement('div');
      d.className = 'wb-txt';
      d.textContent = v;
      d.style.top = (18 + Math.random() * 45) + '%';
      d.style.left = (6 + Math.random() * 40) + '%';
      d.style.color = color;
      d.title = 'اسحب لنقل النص';
      texts.appendChild(d); inp.value = ''; inp.focus();
      makeDraggable(d);
    }
    function makeDraggable(el) {
      let sx = 0, sy = 0, ox = 0, oy = 0, on = false;
      el.addEventListener('pointerdown', (e) => {
        on = true; sx = e.clientX; sy = e.clientY;
        const r = el.getBoundingClientRect(); ox = r.left; oy = r.top;
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener('pointermove', (e) => {
        if (!on) return;
        const w = wrap.getBoundingClientRect();
        el.style.left = (ox - w.left + e.clientX - sx) + 'px';
        el.style.top = (oy - w.top + e.clientY - sy) + 'px';
      });
      el.addEventListener('pointerup', () => { on = false; });
    }
    body.querySelector('#wbTypeClear').addEventListener('click', () => { texts.innerHTML = ''; });
    wbState = { fit };
    setTimeout(fit, 30);
    window.addEventListener('resize', fit);
  }

  /* ---------------- quiz ---------------- */
  let qz = null;
  function openQuiz() {
    open('المسابقات');
    qz = { tab: 'tajweed', i: 0, score: 0, answered: false, order: [] };
    body.innerHTML = `
      <div class="qz">
        <div class="qz-tabs">
          <button class="btn sm primary" data-t="tajweed" type="button">📚 التجويد (${QD.tajweed.length} سؤال)</button>
          <button class="btn sm" data-t="quran" type="button">📖 القرآن (${QD.quran.length} سؤال)</button>
        </div>
        <div class="qz-bar">
          <span class="chip">السؤال <b id="qzNum">1</b> من <b id="qzTot">200</b></span>
          <span class="chip">النقاط <b id="qzScore">0</b></span>
          <span class="grow"></span>
          <button class="btn sm" id="qzShuffle" type="button">🎲 سؤال عشوائي</button>
          <button class="btn sm" id="qzReset" type="button">↺ من البداية</button>
        </div>
        <div class="qz-q" id="qzQ">—</div>
        <div class="qz-opts" id="qzOpts"></div>
        <div class="qz-fb" id="qzFb"></div>
        <div class="qz-foot">
          <button class="btn primary" id="qzNext" type="button">السؤال التالي ▶</button>
          <span class="qz-src" id="qzSrc"></span>
        </div>
      </div>`;
    body.querySelectorAll('.qz-tabs button').forEach((b) => b.addEventListener('click', () => {
      body.querySelectorAll('.qz-tabs button').forEach((x) => { x.classList.remove('primary'); });
      b.classList.add('primary');
      qz.tab = b.dataset.t; qz.i = 0; qz.score = 0; render();
    }));
    body.querySelector('#qzNext').addEventListener('click', () => {
      const arr = QD[qz.tab];
      qz.i = (qz.i + 1) % arr.length; render();
    });
    body.querySelector('#qzShuffle').addEventListener('click', () => {
      qz.i = Math.floor(Math.random() * QD[qz.tab].length); render();
    });
    body.querySelector('#qzReset').addEventListener('click', () => {
      qz.i = 0; qz.score = 0; render();
    });
    render();
  }
  function render() {
    const arr = QD[qz.tab] || [];
    const q = arr[qz.i]; if (!q) return;
    body.querySelector('#qzNum').textContent = qz.i + 1;
    body.querySelector('#qzTot').textContent = arr.length;
    body.querySelector('#qzScore').textContent = qz.score;
    body.querySelector('#qzQ').textContent = q.q;
    body.querySelector('#qzSrc').textContent = 'المصدر: ' + (q.src || '');
    body.querySelector('#qzFb').textContent = '';
    qz.answered = false;
    const box = body.querySelector('#qzOpts');
    box.innerHTML = '';
    q.opts.forEach((o, idx) => {
      const b = document.createElement('button');
      b.className = 'qz-opt';
      b.type = 'button';
      b.textContent = o;
      b.addEventListener('click', () => {
        if (qz.answered) return;
        qz.answered = true;
        const ok = idx === q.a;
        b.classList.add(ok ? 'ok' : 'no');
        if (!ok) box.children[q.a].classList.add('ok');
        if (ok) qz.score++;
        body.querySelector('#qzScore').textContent = qz.score;
        body.querySelector('#qzFb').textContent = ok ? 'إجابة صحيحة، أحسنت' : 'إجابة غير صحيحة — الإجابة الصحيحة: ' + q.opts[q.a];
        try {
          if (ok && window.sfxCorrect) window.sfxCorrect();
          else if (!ok && window.sfxWrong) window.sfxWrong();
          try { if (window.quizFx) window.quizFx(ok); } catch (e) {}
        } catch (e) {}
      });
      box.appendChild(b);
    });
  }

  window.openQuiz = openQuiz;
  window.openWhiteboard = openWhiteboard;
  window.closeAmalOverlay = close;
})();
