/* js-salam-core.js — منطق لعبة «سلم الآيات» (بدون واجهة، يصلح للاختبار)
   كل النص القرآني يُقرأ من نفس مصدر التطبيق: window.SURAH_DATA (quran.com v4 — رسم عثماني). */
(function (root) {
  'use strict';

  /* ===== الإعدادات (تُعدَّل من هنا) ===== */
  var CFG = {
    CARDS_PER_ROUND: 8,         /* أقصى عدد آيات في الجولة الواحدة — السور الطويلة تتقسم جولات */
    SHUFFLE_EVERY_ROUND: true,  /* إعداد: ترتيب الآيات عشوائي في كل مرة (زر في شاشة المعلمة يتحكم فيه أيضًا) */
    SHOW_TIMER: true,           /* إعداد: عداد وقت بسيط */
    MIN_CARDS: 2
  };

  function all() { return (root.SURAH_DATA && root.SURAH_DATA.surahs) || {}; }

  function surahList() {
    var d = all(), out = [], k;
    for (k in d) if (Object.prototype.hasOwnProperty.call(d, k)) out.push(+k);
    out.sort(function (a, b) { return a - b; });
    return out;
  }

  function surahInfo(sn) {
    var s = all()[sn];
    if (!s) return null;
    return { n: s.n, name: s.name, versesCount: s.verses.length };
  }

  function roundsFor(sn) {
    var s = all()[sn];
    if (!s) return 0;
    return Math.max(1, Math.ceil(s.verses.length / CFG.CARDS_PER_ROUND));
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* جولة واحدة: آيات متتالية من السورة، مرتّبة صحيحًا في verses، ومبعثرة في order */
  function buildRound(sn, round, opts) {
    opts = opts || {};
    var s = all()[sn];
    if (!s || !s.verses || !s.verses.length) return null;
    var per = Math.max(CFG.MIN_CARDS, CFG.CARDS_PER_ROUND || 8);
    var total = roundsFor(sn);
    round = Math.max(1, Math.min(total, round || 1));
    var from = (round - 1) * per, to = Math.min(s.verses.length, from + per);
    var verses = [], i, v;
    for (i = from; i < to; i++) {
      v = s.verses[i];
      verses.push({ n: v.n, key: v.key, text: v.text });
    }
    var order = [];
    for (i = 0; i < verses.length; i++) order.push(i);
    var doShuffle = (opts.shuffle === undefined) ? !!CFG.SHUFFLE_EVERY_ROUND : !!opts.shuffle;
    if (doShuffle) shuffle(order);
    return {
      v: 1,
      gid: 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
      surah: +sn, name: s.name, round: round, rounds: total,
      total: s.verses.length, from: from + 1, to: to,
      verses: verses, order: order, ts: Date.now()
    };
  }

  /* الكارت الصحيح هو الآية اللي بعد آخر آية اتحطت.
     بعض الآيات نصها متطابق حرفيًا (مثل الكافرون ٣ و٥، والإنشقاق ٢ و٥)،
     فالكارتين متكافئين: أي واحد فيهم يتحسب صح في مكانه. */
  function isCorrect(game, verseIdx, placed) {
    if (!game || !game.verses) return false;
    var a = game.verses[verseIdx], b = game.verses[placed];
    if (!a || !b) return false;
    return a.text === b.text;
  }

  /* الكروت اللي لسه في السطح — أي كارت اتحط بيتشال بالـ index بتاعه */
  function deckOf(game, used) {
    var out = [], i;
    if (!game || !game.order) return out;
    for (i = 0; i < game.order.length; i++) if (used.indexOf(game.order[i]) < 0) out.push(game.order[i]);
    return out;
  }

  root.SALAM_CFG = CFG;
  root.SalamCore = {
    CFG: CFG,
    surahList: surahList,
    surahInfo: surahInfo,
    roundsFor: roundsFor,
    buildRound: buildRound,
    isCorrect: isCorrect,
    deckOf: deckOf,
    shuffle: shuffle
  };
})(typeof window !== 'undefined' ? window : globalThis);
