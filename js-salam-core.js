/* js-salam-core.js — منطق لعبة «سلم الآيات» (بدون واجهة، يصلح للاختبار)
   كل النص القرآني يُقرأ من نفس مصدر التطبيق: window.SURAH_DATA (quran.com v4 — رسم عثماني). */
(function (root) {
  'use strict';

  /* ===== الإعدادات (تُعدَّل من هنا) ===== */
  var CFG = {
    CARDS_PER_ROUND: 8,         /* عدد الآيات في الجزء الواحد — السورة الطويلة تتقسم أجزاء والتلميذ يكمّل لحد آخرها */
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

  function perPart() { return Math.max(CFG.MIN_CARDS, CFG.CARDS_PER_ROUND || 8); }

  function partsCount(sn) {
    var s = all()[sn];
    if (!s || !s.verses.length) return 0;
    return Math.max(1, Math.ceil(s.verses.length / perPart()));
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* السورة كلها: أجزاء متتالية، كل جزء فيه آياته بالترتيب الصحيح + ترتيب عرض مبعثر */
  function buildSurah(sn, opts) {
    opts = opts || {};
    var s = all()[sn];
    if (!s || !s.verses || !s.verses.length) return null;
    var per = perPart(), total = s.verses.length, parts = [], i, j, v;
    var doShuffle = (opts.shuffle === undefined) ? !!CFG.SHUFFLE_EVERY_ROUND : !!opts.shuffle;
    for (i = 0; i < total; i += per) {
      var verses = [], order = [];
      for (j = i; j < Math.min(total, i + per); j++) {
        v = s.verses[j];
        verses.push({ n: v.n, key: v.key, text: v.text });
        order.push(verses.length - 1);
      }
      if (doShuffle) shuffle(order);
      parts.push({ verses: verses, order: order, from: i + 1, to: Math.min(total, i + per) });
    }
    return {
      v: 2,
      gid: 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
      surah: +sn, name: s.name, total: total, per: per, parts: parts, ts: Date.now()
    };
  }

  /* الكارت الصحيح هو الآية اللي بعد آخر آية اتحطت في نفس الجزء.
     بعض الآيات نصها متطابق حرفيًا (مثل الكافرون ٣ و٥، والإنشقاق ٢ و٥)،
     فالكارتين متكافئين: أي واحد فيهم يتحسب صح في مكانه. */
  function isCorrect(part, verseIdx, placed) {
    if (!part || !part.verses) return false;
    var a = part.verses[verseIdx], b = part.verses[placed];
    if (!a || !b) return false;
    return a.text === b.text;
  }

  /* الكروت اللي لسه في السطح — أي كارت اتحط بيتشال بالـ index بتاعه */
  function deckOf(part, used) {
    var out = [], i;
    if (!part || !part.order) return out;
    for (i = 0; i < part.order.length; i++) if (used.indexOf(part.order[i]) < 0) out.push(part.order[i]);
    return out;
  }

  root.SALAM_CFG = CFG;
  root.SalamCore = {
    CFG: CFG,
    surahList: surahList,
    surahInfo: surahInfo,
    partsCount: partsCount,
    perPart: perPart,
    buildSurah: buildSurah,
    isCorrect: isCorrect,
    deckOf: deckOf,
    shuffle: shuffle
  };
})(typeof window !== 'undefined' ? window : globalThis);
