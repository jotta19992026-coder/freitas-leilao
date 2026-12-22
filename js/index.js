// Freitas Leilões — página inicial: lotes em destaque + seções por leilão (ordem cronológica).
(function () {
  'use strict';
  // Renderiza depois que os lotes chegam do Supabase (ou do catálogo local, se offline).
  if (window.NLLoader) window.NLLoader.show(10000);
  (window.NLStore ? window.NLStore.ready : Promise.resolve()).then(function () {
    var lots = window.NLStore ? window.NLStore.lots() : (window.NL_LOTS || []);
    var card = window.NLCard;

    // Ordem cronológica; lotes abertos primeiro e encerrados depois.
    var byDate = lots.slice().sort(function (a, b) {
      var da = window.NL_DATEINFO(a), db = window.NL_DATEINFO(b);
      var oa = da.status.k === 'closed' ? 1 : 0;
      var ob = db.status.k === 'closed' ? 1 : 0;
      return oa - ob || da.sortKey - db.sortKey;
    });

    // Contadores da faixa de estatísticas (o HTML traz valores de fallback).
    var stats = document.querySelectorAll('.stats .stat');
    if (stats.length) {
      var openAuctions = {};
      var counts = { auctions: 0, lots: lots.length, carro: 0, moto: 0, pesado: 0, imovel: 0 };
      lots.forEach(function (l) {
        if (window.NL_DATEINFO(l).status.k !== 'closed') openAuctions[l.auctionNum || l.auction] = 1;
        if (counts[l.cat] != null) counts[l.cat] += 1;
      });
      counts.auctions = Object.keys(openAuctions).length;
      Array.prototype.forEach.call(stats, function (el) {
        var key = el.getAttribute('data-stat');
        var strong = el.querySelector('strong');
        if (key && strong && counts[key] != null) strong.textContent = counts[key];
      });
    }

    // Próximos leilões: gerados a partir das datas atuais do banco (editáveis no painel).
    var events = document.getElementById('upcoming-events');
    if (events && window.NL_EVENT_LIST) {
      events.innerHTML = window.NL_EVENT_LIST(lots, 4, true) ||
        '<p class="empty">Nenhum leilão programado no momento.</p>';
    }

    // Datas do filtro "Data do leilão" da home (antes eram opções fixas no HTML).
    var dateSel = document.getElementById('finder-date');
    if (dateSel) {
      var seen = {};
      var dates = [];
      lots.forEach(function (l) {
        var di = window.NL_DATEINFO(l);
        if (!seen[di.dm]) { seen[di.dm] = true; dates.push(di); }
      });
      dates.sort(function (a, b) { return a.sortKey - b.sortKey; });
      dates.forEach(function (di) {
        var o = document.createElement('option');
        o.value = di.dm;
        o.textContent = di.dm;
        dateSel.appendChild(o);
      });
    }

    // Lotes em destaque — veículos e motos primeiro, com mais lances e maior valor.
    var grid = document.getElementById('featured-grid');
    if (grid) {
      var veiculos = lots.slice()
        .filter(function (l) { return l.cat === 'carro' || l.cat === 'moto' || l.cat === 'pesado'; })
        .sort(function (a, b) {
          var ba = a.bid_count || a.bids || 0, bb = b.bid_count || b.bids || 0;
          var pa = a.current_price || a.price || 0, pb = b.current_price || b.price || 0;
          if (ba !== bb) return bb - ba;
          return pb - pa;
        });
      var featured = veiculos.slice(0, 12);
      if (!featured.length) featured = byDate.slice(0, 8);
      grid.innerHTML = featured.map(function (l) { return card(l, { home: true }); }).join('');
    }

    // Seções por leilão, blocos em ordem cronológica
    var wrap = document.getElementById('auction-sections');
    if (wrap) {
      var catPrioIdx = { carro: 0, moto: 1, pesado: 2, nautico: 3, equipamento: 4, imovel: 5 };
      var groups = {};
      byDate.forEach(function (l) { (groups[l.auction] = groups[l.auction] || []).push(l); });
      Object.keys(groups).forEach(function (name) {
        groups[name].sort(function (a, b) {
          var ca = catPrioIdx[a.cat] != null ? catPrioIdx[a.cat] : 9;
          var cb = catPrioIdx[b.cat] != null ? catPrioIdx[b.cat] : 9;
          return ca - cb;
        });
        // Limitar imóveis a 6 por seção para não dominar a home
        var imovCount = 0;
        groups[name] = groups[name].filter(function (l) {
          if (l.cat === 'imovel') { imovCount++; return imovCount <= 6; }
          return true;
        });
      });
      var MIN_SECTION = 4;
      var names = Object.keys(groups).sort(function (a, b) {
        var aHasVeh = groups[a].some(function (l) { return l.cat === 'carro' || l.cat === 'moto' || l.cat === 'pesado'; }) ? 0 : 1;
        var bHasVeh = groups[b].some(function (l) { return l.cat === 'carro' || l.cat === 'moto' || l.cat === 'pesado'; }) ? 0 : 1;
        if (aHasVeh !== bHasVeh) return aHasVeh - bHasVeh;
        return window.NL_DATEINFO(groups[a][0]).sortKey - window.NL_DATEINFO(groups[b][0]).sortKey;
      });
      var remainderLots = [];
      var sectionsHtml = names.map(function (name) {
        var gLots = groups[name];
        if (gLots.length < MIN_SECTION) {
          remainderLots = remainderLots.concat(gLots);
          return '';
        }
        var di = window.NL_DATEINFO(gLots[0]);
        var type = name.replace(/\s*—.*$/, '');
        return '<div class="auction-block"><div class="auction-block__head">' +
          '<div class="auction-block__when"><h3>' + di.weekday + ' · ' + di.date + '</h3>' +
          '<span class="auction-block__type">' + type + '</span></div>' +
          '<a class="link" href="lotes.html">Ver todos os itens →</a></div>' +
          '<div class="auction-row">' + gLots.map(function (l) { return card(l, { home: true }); }).join('') + '</div></div>';
      }).join('');
      if (remainderLots.length) {
        var cols = Math.min(remainderLots.length, 5);
        sectionsHtml += '<div class="auction-block"><div class="auction-block__head">' +
          '<div class="auction-block__when"><h3>Mais lotes disponíveis</h3>' +
          '<span class="auction-block__type">Veja também</span></div>' +
          '<a class="link" href="lotes.html">Ver todos os itens →</a></div>' +
          '<div class="auction-row--grid" style="--nl-cols:' + cols + '">' +
          remainderLots.map(function (l) { return card(l, { home: true }); }).join('') +
          '</div></div>';
      }
      wrap.innerHTML = sectionsHtml;
    }

    if (window.NLTimers) window.NLTimers.scan();
    if (window.NLLoader) window.NLLoader.hide();
  });
})();

// Painel de login/cadastro na página inicial
(function () {
  'use strict';
  var panel = document.getElementById('authpanel');
  if (!panel || !window.NLAuth) return;

  var u = window.NLAuth.current();
  if (u) {
    document.getElementById('authpanel-forms').innerHTML =
      '<div class="authpanel__card authpanel__welcome"><h3>Olá, ' + u.name + '!</h3>' +
      '<p class="muted">Você já está conectado.</p>' +
      '<a class="btn btn--primary btn--block" href="minha-conta.html">Ir para Minha conta</a>' +
      '<a class="btn btn--ghost btn--block" href="#" id="home-logout" style="margin-top:.6rem">Sair</a></div>';
    document.getElementById('home-logout').addEventListener('click', function (e) {
      e.preventDefault(); window.NLAuth.logout().then(function () { location.reload(); });
    });
    return;
  }

  document.getElementById('home-login').addEventListener('submit', function (e) {
    e.preventDefault();
    var m = document.getElementById('hl-msg');
    window.NLAuth.login(document.getElementById('hl-email').value, document.getElementById('hl-pass').value).then(function (r) {
      if (r.ok) location.href = 'minha-conta.html';
      else { m.textContent = r.error; m.className = 'form__msg form__msg--err'; }
    });
  });

  document.getElementById('home-signup').addEventListener('submit', function (e) {
    e.preventDefault();
    var m = document.getElementById('hs-msg');
    window.NLAuth.signup(document.getElementById('hs-name').value, document.getElementById('hs-email').value, document.getElementById('hs-pass').value).then(function (r) {
      if (r.ok && r.needsConfirm) { m.textContent = 'Conta criada! Confirme pelo link enviado ao seu e-mail para entrar.'; m.className = 'form__msg form__msg--ok'; }
      else if (r.ok) location.href = 'minha-conta.html';
      else { m.textContent = r.error; m.className = 'form__msg form__msg--err'; }
    });
  });
})();
