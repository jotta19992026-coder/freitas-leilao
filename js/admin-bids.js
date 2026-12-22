// Freitas Leilões — Lances reais automáticos (painel admin).
// Injeta lances REAIS no Supabase via RPC admin_inject_bid.
// Requer que a migração 009 tenha sido executada no banco.
(function () {
  'use strict';

  var NAMES = [
    'Ana S.', 'Bruno L.', 'Carla R.', 'Diego A.', 'Elisa P.',
    'Fábio N.', 'Gisele M.', 'Heitor B.', 'Ivone C.', 'João F.',
    'Karina G.', 'Lucas M.', 'Marina P.', 'Nelson R.', 'Olívia S.',
    'Paulo V.', 'Renata L.', 'Sérgio T.', 'Tainá F.', 'Vitor A.'
  ];

  var timer = null;
  var running = false;
  var injected = 0;
  var errors = 0;

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function getConfig() {
    var iv = parseInt((document.getElementById('rb-interval') || {}).value, 10) || 15;
    var scope = (document.getElementById('rb-scope') || {}).value || 'open';
    return { iv: iv, scope: scope };
  }

  function setStatus(msg, type) {
    var el = document.getElementById('rb-status');
    if (!el) return;
    el.innerHTML = msg;
    el.className = 'muted' + (type ? ' rb-status--' + type : '');
  }

  function fetchOpenLots() {
    var supa = window.NLSupa;
    if (!supa) return Promise.resolve([]);
    var cfg = getConfig();
    var q = supa.from('lots')
      .select('id,n,title,price,current_price,increment,ends_at,status')
      .eq('status', 'published')
      .not('ends_at', 'is', null);
    return q.then(function (r) {
      if (r.error || !r.data) return [];
      var now = Date.now();
      return r.data.filter(function (l) {
        if (cfg.scope === 'open') return Date.parse(l.ends_at) > now;
        return true; // 'all' inclui encerrados
      }).map(function (l) {
        var base = Number(l.price) || 0;
        var cur = l.current_price != null ? Number(l.current_price) : base;
        var step = Number(l.increment) || Math.max(100, Math.round(base * 0.01 / 100) * 100);
        return { id: Number(l.id), n: l.n, title: l.title, price: cur, basePrice: base, step: step };
      });
    }, function () { return []; });
  }

  function injectOneBid() {
    var supa = window.NLSupa;
    if (!supa) return;
    fetchOpenLots().then(function (lots) {
      if (!lots.length) { setStatus('Nenhum lote disponível.'); return; }
      var lot = pick(lots);
      var amount = lot.price + lot.step * (Math.random() < 0.25 ? 2 : 1);
      // Arredonda para múltiplo do passo
      amount = Math.round(amount / lot.step) * lot.step;
      var name = pick(NAMES);
      supa.rpc('admin_inject_bid', { p_lot_id: lot.id, p_amount: amount, p_bidder_name: name })
        .then(function (r) {
          if (r.error) {
            errors++;
            setStatus('⚠ Erro: ' + (r.error.message || 'falha ao injetar lance') +
              ' — verifique se a migração 009 foi executada no banco.', 'err');
          } else {
            injected++;
            var d = r.data || {};
            setStatus(
              '<span class="sim-live"></span>' +
              '<strong>' + injected + '</strong> lance(s) gravado(s) no banco · ' +
              'último: Lote ' + lot.n + ' — ' + window.NL_BRL(amount) + ' (' + name + ')' +
              (errors ? ' · <span style="color:var(--red)">' + errors + ' erro(s)</span>' : ''),
              'ok'
            );
          }
          schedule();
        }, function () { errors++; schedule(); });
    });
  }

  function schedule() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (!running) return;
    var cfg = getConfig();
    timer = setTimeout(injectOneBid, cfg.iv * 1000 * (0.75 + Math.random() * 0.5));
  }

  function wireUI() {
    var btnStart = document.getElementById('rb-start');
    var btnStop  = document.getElementById('rb-stop');
    if (!btnStart || !btnStop) return;

    btnStart.addEventListener('click', function () {
      injected = 0; errors = 0;
      running = true;
      btnStart.hidden = true;
      btnStop.hidden = false;
      setStatus('<span class="sim-live"></span>Lances reais <strong>ativos</strong>…');
      injectOneBid();
    });
    btnStop.addEventListener('click', function () {
      running = false;
      if (timer) { clearTimeout(timer); timer = null; }
      btnStart.hidden = false;
      btnStop.hidden = true;
      setStatus('Parado. ' + injected + ' lance(s) gravado(s) no banco nesta sessão.');
    });
  }

  // Liga o painel quando o DOM estiver pronto
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireUI);
  } else {
    wireUI();
  }
})();
