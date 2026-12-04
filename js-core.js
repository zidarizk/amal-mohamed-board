/* ===== سبورة أمل محمد — النواة ===== */
const qs = (s, r = document) => r.querySelector(s);
const qsa = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const arNum = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const store = {
  get(k, d) { try { const v = localStorage.getItem('amal:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('amal:' + k, JSON.stringify(v)); } catch (e) {} }
};
const DATA = (window.SURAH_DATA && window.SURAH_DATA.surahs) || {};

function toast(msg, ms = 2200) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}
function confetti(n = 44) {
  const colors = ['#2fb59a', '#ff7a59', '#f7b731', '#7b3fa0', '#43c6a8', '#ff9f80'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.animationDelay = Math.random() * 0.5 + 's';
    c.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 2600);
  }
}
let AC = null;
function beep(freq = 660, dur = 0.13, type = 'sine', vol = 0.18) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = freq; o.connect(g); g.connect(AC.destination);
    g.gain.setValueAtTime(vol, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + dur);
    o.start(); o.stop(AC.currentTime + dur);
  } catch (e) {}
}
const sndOk = () => { beep(784, 0.1); setTimeout(() => beep(1046, 0.14), 110); };
const sndWin = () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.16), i * 110)); };
const sndNo = () => beep(200, 0.22, 'triangle', 0.12);
const sndTick = () => beep(1200, 0.05, 'square', 0.06);

/* ===== التجويد ===== */
const TAJWEED = {
  ghunnah: { name: 'غُنّة', color: '#c2185b', hint: 'صوت من الأنف بمقدار حركتين في النون والميم المشددة' },
  ham_wasl: { name: 'همزة وصل', color: '#9aa8a4', hint: 'تُنطق في الابتداء وتسقط في الوصل' },
  laam_shamsiyah: { name: 'لام شمسية', color: '#9aa8a4', hint: 'تُكتب ولا تُنطق، والحرف بعدها مشدد' },
const qs = (s, r = document) => r.querySelector(s);
const qsa = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const arNum = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const store = {
  get(k, d) { try { const v = localStorage.getItem('amal:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('amal:' + k, JSON.stringify(v)); } catch (e) {} }
};
const DATA = (window.SURAH_DATA && window.SURAH_DATA.surahs) || {};
let SOUND = store.get('sound', true);
function setSound(on) { SOUND = !!on; store.set('sound', SOUND); return SOUND; }
function soundLabel() { return SOUND ? '🔔 الصوت' : '🔇 صامت'; }

function toast(msg, ms = 2200) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}
function confetti(n = 44) {
  const colors = ['#2fb59a', '#ff7a59', '#f7b731', '#7b3fa0', '#43c6a8', '#ff9f80'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.animationDelay = Math.random() * 0.5 + 's';
    c.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 2600);
  }
}
let AC = null;
function beep(freq = 660, dur = 0.13, type = 'sine', vol = 0.18) {
  if (!SOUND) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = freq; o.connect(g); g.connect(AC.destination);
    g.gain.setValueAtTime(vol, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + dur);
    o.start(); o.stop(AC.currentTime + dur);
  } catch (e) {}
}
function noiseBurst(dur = 0.5, vol = 0.09) {
  if (!SOUND) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const n = Math.floor(AC.sampleRate * dur);
    const buf = AC.createBuffer(1, n, AC.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) {
      const env = Math.pow(1 - i / n, 2.2);
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = AC.createBufferSource(); src.buffer = buf;
    const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.8;
    const g = AC.createGain(); g.gain.value = vol;
    src.connect(bp); bp.connect(g); g.connect(AC.destination);
    src.start();
  } catch (e) {}
}
const sndOk = () => {
  [784, 988, 1175].forEach((f, i) => setTimeout(() => beep(f, 0.13, 'sine', 0.16), i * 95));
  setTimeout(() => noiseBurst(0.55, 0.07), 240);
};
const sndWin = () => {
  [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => beep(f, 0.16, 'sine', 0.18), i * 105));
  setTimeout(() => noiseBurst(0.9, 0.1), 420);
};
const sndNo = () => { beep(392, 0.13, 'sine', 0.13); setTimeout(() => beep(294, 0.2, 'sine', 0.11), 130); };
const sndTick = () => beep(1050, 0.045, 'triangle', 0.07);
const sndTimer = () => { [660, 880, 660, 880, 1320].forEach((f, i) => setTimeout(() => beep(f, 0.18, 'sine', 0.2), i * 190)); };

/* ===== التجويد ===== */
const TAJWEED = {
  ghunnah: { name: 'غُنّة', color: '#c2185b', hint: 'صوت من الأنف بمقدار حركتين في النون والميم المشددة' },
  ham_wasl: { name: 'همزة وصل', color: '#9aa8a4', hint: 'تُنطق في الابتداء وتسقط في الوصل' },
  laam_shamsiyah: { name: 'لام شمسية', color: '#9aa8a4', hint: 'تُكتب ولا تُنطق، والحرف بعدها مشدد' },
  slnt: { name: 'حرف لا يُنطق', color: '#b3bdb9', hint: 'يُكتب في الرسم ولا يُنطق' },
  qalaqah: { name: 'قلقلة', color: '#e08b00', hint: 'اهتزاز الصوت في حروف (قُطْبُ جَدٍّ) عند السكون' },
  ikhafa: { name: 'إخفاء', color: '#00897b', hint: 'نون ساكنة أو تنوين بين الإظهار والإدغام مع غنة' },
  ikhafa_shafawi: { name: 'إخفاء شفوي', color: '#00897b', hint: 'ميم ساكنة قبل الباء تُخفى مع غنة' },
  iqlab: { name: 'إقلاب', color: '#e64a19', hint: 'النون الساكنة أو التنوين تُقلب ميمًا عند الباء' },
  idgham_ghunnah: { name: 'إدغام بغنة', color: '#7b3fa0', hint: 'إدخال النون في (ي ن م و) مع غنة' },
  idgham_wo_ghunnah: { name: 'إدغام بغير غنة', color: '#8e4fb5', hint: 'إدخال النون في اللام والراء بغير غنة' },
  idgham_shafawi: { name: 'إدغام شفوي', color: '#7b3fa0', hint: 'ميم ساكنة بعدها ميم تُدغم فيها' },
  idgham_mutajanisayn: { name: 'إدغام متجانسين', color: '#7b3fa0', hint: 'حرفان اتحدا مخرجًا واختلفا صفة فيُدغم أحدهما في الآخر' },
  madda_normal: { name: 'مد طبيعي', color: '#1565c0', hint: 'مد بمقدار حركتين' },
  madda_permissible: { name: 'مد جائز', color: '#1e88e5', hint: 'مد يجوز فيه القصر أو الزيادة' },
  madda_obligatory: { name: 'مد واجب', color: '#0d3f8f', hint: 'مد متصل بمقدار ٤ أو ٥ حركات' },
  madda_necessary: { name: 'مد لازم', color: '#0d3f8f', hint: 'مد بمقدار ٦ حركات' }
};

function parseTajweed(markup) {
  const out = []; let stack = []; let last = 0;
  const re = /<tajweed class=([a-z_]+)>|<\/tajweed>|<span class=end>[\s\S]*?<\/span>/g;
  let m;
  const push = (t) => { for (const ch of t) out.push({ c: ch, cls: stack.length ? stack[stack.length - 1] : null }); };
  while ((m = re.exec(markup))) {
    push(markup.slice(last, m.index));
    if (m[0].slice(0, 9) === '<tajweed') stack.push(m[1]);
    else if (m[0] === '</tajweed>') stack.pop();
    last = re.lastIndex;
  }
  push(markup.slice(last));
  return out;
}

function ayahWords(verse) {
  const chars = parseTajweed(verse.tj || verse.text || '');
  const words = []; let cur = [];
  for (const ch of chars) {
    if (/\s/.test(ch.c)) { if (cur.length) { words.push(cur); cur = []; } }
    else cur.push(ch);
  }
  if (cur.length) words.push(cur);
  return words;
}

function wordsHTML(verse, opts = {}) {
  const words = ayahWords(verse);
  return words.map((w, wi) => {
    let html = '', run = '', runCls = null;
    const flush = () => { if (!run) return; html += runCls ? '<span class="tj-' + runCls + '">' + esc(run) + '</span>' : esc(run); run = ''; };
    for (const ch of w) {
      if (ch.cls !== runCls) { flush(); runCls = ch.cls; }
      run += ch.c;
    }
    flush();
    const blank = opts.blanks && opts.blanks.has(wi) ? ' blank' : '';
    return '<span class="word' + blank + '" data-w="' + wi + '" data-key="' + verse.key + '">' + html + '</span>';
  }).join(' ');
}

/* ===== الاتصال الحي (MQTT عبر وسيط عام مجاني) ===== */
const MQTT_URLS = ['wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const TOPIC_ROOT = 'amal-mohamed-board-v1/room/';

class Room {
  constructor(code, role, handlers) {
    this.code = code.toUpperCase();
    this.role = role;
    this.h = handlers || {};
    this.urlIdx = 0;
    this.client = null;
    this.connected = false;
    this.topic = TOPIC_ROOT + this.code + '/';
  }
  connect() {
    if (typeof mqtt === 'undefined') { this.h.onStatus && this.h.onStatus('off', 'تعذر تحميل مكتبة الاتصال'); return; }
    const url = MQTT_URLS[this.urlIdx % MQTT_URLS.length];
    const cid = 'amal-' + this.role + '-' + Math.random().toString(16).slice(2, 10);
    this.client = mqtt.connect(url, { clientId: cid, clean: true, connectTimeout: 9000, reconnectPeriod: 0, keepalive: 30 });
    let settled = false;
    const fail = (why) => {
      if (settled) return; settled = true;
      try { this.client.end(true); } catch (e) {}
      this.connected = false;
      this.urlIdx++;
      if (this.urlIdx < MQTT_URLS.length * 2) setTimeout(() => this.connect(), 400);
      else this.h.onStatus && this.h.onStatus('off', why || 'لا يوجد اتصال');
    };
    this.client.on('connect', () => {
      settled = true; this.connected = true;
      this.h.onStatus && this.h.onStatus('on');
      if (this.role === 'teacher') {
        this.sub(this.topic + 'answer'); this.sub(this.topic + 'join'); this.sub(this.topic + 'leave');
        this.sub(this.topic + 'draw');
        this.publish(this.topic + 'live', { teacher: true, ts: Date.now() }, true);
        this.h.onReady && this.h.onReady();
      } else {
        this.sub(this.topic + 'state'); this.sub(this.topic + 'live');
        this.publish(this.topic + 'join', { name: this.h.name || '' });
        this.h.onReady && this.h.onReady();
      }
    });
    this.client.on('message', (t, payload) => {
      let obj = null;
      try { obj = JSON.parse(payload.toString()); } catch (e) { return; }
      const kind = t.slice(this.topic.length);
      if (this.h.onMessage) this.h.onMessage(kind, obj);
    });
    this.client.on('error', (e) => fail('خطأ في الاتصال'));
    this.client.on('close', () => { if (!settled) fail('انقطع الاتصال'); this.connected = false; this.h.onStatus && this.h.onStatus('off'); });
    setTimeout(() => { if (!this.connected) fail('انتهت مهلة الاتصال'); }, 11000);
  }
  sub(t) { try { this.client.subscribe(t, { qos: 0 }); } catch (e) {} }
  publish(t, obj, retain) { try { this.client.publish(t, JSON.stringify(obj), { qos: 0, retain: !!retain }); } catch (e) {} }
}

/* ===== أدوات مشتركة ===== */
function makeCode() {
  const A = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let s = '';
  for (let i = 0; i < 8; i++) s += A[Math.floor(Math.random() * A.length)];
  return s;
}
function joinURL(code) {
  const base = location.origin + location.pathname;
  return base + '?role=student&room=' + encodeURIComponent(code);
}
function pageURL() { return location.origin + location.pathname; }
function setURL(params) {
  const u = new URL(location.href);
  Object.keys(params).forEach((k) => params[k] == null ? u.searchParams.delete(k) : u.searchParams.set(k, params[k]));
  history.replaceState({}, '', u.toString());
}
