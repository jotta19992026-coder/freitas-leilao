// Freitas Leilões — cronômetros dos lotes. data-ends-at="<epoch ms>" (prazo real do banco) ou
// data-ends="+25h33m"/"+8d" (a partir de agora, catálogo local).
(function () {
  'use strict';
  var items = [];

  function parseOffset(str) {
    if (!str) return 0;
    var ms = 0, d = str.match(/(\d+)\s*d/), h = str.match(/(\d+)\s*h/), m = str.match(/(\d+)\s*m/);
    if (d) ms += parseInt(d[1], 10) * 86400000;
    if (h) ms += parseInt(h[1], 10) * 3600000;
    if (m) ms += parseInt(m[1], 10) * 60000;
    return ms;
  }
  function fmt(ms) {
    if (ms <= 0) return 'Encerrado';
    var s = Math.floor(ms / 1000);
    var d = Math.floor(s / 86400); s -= d * 86400;
    var hh = Math.floor(s / 3600); s -= hh * 3600;
    var mm = Math.floor(s / 60); s -= mm * 60;
    var time = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    return d > 0 ? d + 'd ' + time : time;
  }
  function scan() {
    items = [];
    document.querySelectorAll('.lot__timer,[data-countdown]').forEach(function (el) {
      var at = parseInt(el.getAttribute('data-ends-at'), 10);
      if (at) items.push({ el: el, end: at });
      else if (el.getAttribute('data-ends')) items.push({ el: el, end: Date.now() + parseOffset(el.getAttribute('data-ends')) });
    });
    document.querySelectorAll('.lot__countdown').forEach(function (el) {
      if (el.getAttribute('data-status') === 'closed') return;
      var at = parseInt(el.getAttribute('data-ends'), 10);
      var span = el.querySelector('span');
      if (!span) return;
      if (at) items.push({ el: span, end: at, prefix: 'Encerra em ' });
      else {
        var lot = el.closest('[data-cat]');
        if (lot) {
          var lotId = lot.querySelector('[data-lot-id]');
          var id = lotId ? parseInt(lotId.getAttribute('data-lot-id'), 10) : 0;
          var hours = 24 + ((id * 3 + 7) % 168);
          items.push({ el: span, end: Date.now() + hours * 3600000, prefix: 'Encerra em ' });
        }
      }
    });
    tick();
  }
  function tick() {
    items.forEach(function (t) {
      var text = fmt(t.end - Date.now());
      t.el.textContent = (t.prefix && text !== 'Encerrado') ? t.prefix + text : text;
    });
  }

  window.NLTimers = { scan: scan };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan);
  else scan();
  setInterval(tick, 1000);
})();
