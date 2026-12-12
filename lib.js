/*
 * Grouped frequency tables: class width, frequency density, and the mean, mode and median that come from them.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Histogram = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function fail(message) {
    throw new Error(message);
  }

  // The classes arrive as { from, to, f }, in order.
  function clean(classes) {
    if (!classes || !classes.length) fail('الجدول فاضي، ضيف فئة واحدة على الأقل');
    var rows = classes.map(function (c, i) {
      var from = Number(c.from);
      var to = Number(c.to);
      var f = Number(c.f);
      if (!isFinite(from) || !isFinite(to)) fail('حدود الفئة لازم تكون أرقام');
      if (!isFinite(f) || f < 0) fail('التكرار لازم يكون صفر أو أكبر');
      if (to <= from) fail('نهاية الفئة لازم تكون أكبر من بدايتها');
      if (i > 0 && Math.abs(from - Number(classes[i - 1].to)) > 1e-9) {
        fail('الفئات لازم تكون متصلة، من غير فراغ بينها');
      }
      return { from: from, to: to, f: f };
    });
    return rows;
  }

  function frequencyDensity(f, width) {
    var freq = Number(f);
    var w = Number(width);
    if (!isFinite(freq) || freq < 0) fail('التكرار لازم يكون صفر أو أكبر');
    if (!isFinite(w) || w <= 0) fail('عرض الفئة لازم يكون أكبر من صفر');
    return freq / w;
  }

  // Everything a grouped table can tell you, in one pass.
  function summarise(classes) {
    var rows = clean(classes);
    var total = 0;
    var weighted = 0;
    var best = null;
    var cf = 0;
    var out = rows.map(function (c) {
      var width = c.to - c.from;
      var density = frequencyDensity(c.f, width);
      cf += c.f;
      total += c.f;
      weighted += ((c.from + c.to) / 2) * c.f;
      if (!best || density > best.density) best = { row: c, density: density };
      return { from: c.from, to: c.to, width: width, f: c.f, density: density, cumulative: cf, midpoint: (c.from + c.to) / 2 };
    });
    if (total <= 0) fail('مجموع التكرارات لازم يكون أكبر من صفر');
    var mean = weighted / total;
    var half = total / 2;
    var medianRow = null;
    var before = 0;
    for (var i = 0; i < out.length; i += 1) {
      if (out[i].cumulative >= half) {
        medianRow = out[i];
        before = out[i].cumulative - out[i].f;
        break;
      }
    }
    var median = medianRow.from + ((half - before) / medianRow.f) * medianRow.width;
    return {
      rows: out,
      total: total,
      mean: mean,
      modal: { from: best.row.from, to: best.row.to, density: best.density },
      median: median,
      medianClass: { from: medianRow.from, to: medianRow.to }
    };
  }

  // A short table the page opens with.
  var EXAMPLE = [
    { from: 0, to: 10, f: 4 },
    { from: 10, to: 20, f: 10 },
    { from: 20, to: 40, f: 16 },
    { from: 40, to: 60, f: 10 }
  ];

  return {
    example: EXAMPLE,
    frequencyDensity: frequencyDensity,
    summarise: summarise
  };
});
