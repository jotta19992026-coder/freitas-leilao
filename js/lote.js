// Freitas Leilões — página de detalhe do lote (?id=N).
(function () {
'use strict';
var root = document.getElementById('lot-detail');
if (!root) return;

var id = parseInt(new URLSearchParams(location.search).get('id'), 10);

// Dados mínimos garantidos: a página SEMPRE abre, mesmo sem Supabase.
function baseLot() {
  return {
    id: id || 1,
    n: '01',
    title: 'Lote',
    cat: 'carro',
    catLabel: 'Veículo',
    year: '—',
    km: '—',
    city: '—',
    price: 0,
    bids: 0,
    media: 'c1',
    ends: '+72h',
    auction: 'Leilão Freitas'
  };
}

function getLot() {
  var found = null;
  try {
    if (window.NLStore && typeof window.NLStore.lot === 'function') {
      found = window.NLStore.lot(id);
    }
  } catch (e) { found = null; }
  if (!found) {
    var lists = [window.NL_LOTS, window.NL_REAL_LOTS];
    for (var li = 0; li < lists.length && !found; li++) {
      var arr = lists[li];
      if (!arr || !arr.length) continue;
      for (var j = 0; j < arr.length; j++) {
        if (Number(arr[j].id) === id) { found = arr[j]; break; }
      }
    }
  }
  var base = baseLot();
  if (!found) return base;
  Object.keys(base).forEach(function (k) {
    if (found[k] === undefined || found[k] === null || found[k] === '') found[k] = base[k];
  });
  return found;
}

var lot = getLot();

function esc(t) {
  return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
  });
}

function areaOf(title) {
  var m = String(title || '').match(/([\d.]+,\d+|\d+)\s*m²/);
  return m ? m[1] + ' m²' : 'Consultar edital';
}

function specsForLot(l) {
  var specs = [];
  var ex = window.NL_EXTRA(l);
  if (l.cat === 'imovel') {
    specs.push(['Área', areaOf(l.title)]);
    specs.push(['Localização', l.city]);
  } else if (l.cat === 'equipamento') {
    specs.push(['Itens', l.title]);
    specs.push(['Localização', l.city]);
  } else if (l.cat === 'nautico') {
    specs.push(['Ano/Modelo', l.year]);
    specs.push(['Uso', l.km]);
    specs.push(['Combustível', 'Gasolina']);
    specs.push(['Localização', l.city]);
  } else {
    specs.push(['Ano/Modelo', l.year]);
    specs.push(['Hodômetro', l.km]);
    specs.push(['Combustível', ex.combustivel]);
    specs.push(['Câmbio', ex.cambio]);
    specs.push(['Cor', ex.cor]);
    specs.push(['Portas', ex.portas]);
    specs.push(['Final de placa', ex.placa]);
    specs.push(['Localização', l.city]);
  }
  return specs;
}

function render() {
  var di = window.NL_DATEINFO(lot);
  var ex = window.NL_EXTRA(lot);
  var ed = window.NL_EDITAL(lot);
  var photos = (lot.photos && lot.photos.length) ? lot.photos : [window.NL_IMG_FOR(lot)];
  var liveBadge = '';
  var thumbs = photos.map(function (src, i) {
    return '<span data-src="' + esc(src) + '" class="' + (i === 0 ? 'is-active' : '') + '" role="button" tabindex="0" aria-label="Ver foto ' + (i + 1) + ' de ' + photos.length + '"><img src="' + esc(src) + '" alt="' + esc(lot.title) + ' — foto ' + (i + 1) + ' de ' + photos.length + '" loading="lazy" decoding="async"></span>';
  }).join('');

  var specsHTML = specsForLot(lot).map(function (s) {
    return '<li><span>' + esc(s[0]) + '</span><strong>' + esc(s[1]) + '</strong></li>';
  }).join('') + '<li><span>Lances</span><strong id="d-bids">' + esc(lot.bids) + '</strong></li>';

  var editalHTML = ed ? (
    '<div class="editalbox"><h3>Ficha do edital</h3><ul class="editalbox__list">' +
    '<li><span>Número</span><strong>' + esc(ed.numero) + '</strong></li>' +
    '<li><span>Modalidade</span><strong>' + esc(ed.modalidade) + '</strong></li>' +
    '<li><span>Abertura</span><strong>' + esc(ed.abertura) + '</strong></li>' +
    '<li><span>Encerramento</span><strong>' + esc(ed.encerramento) + '</strong></li>' +
    '<li><span>Leiloeiro</span><strong>' + esc(ed.leiloeiro) + '</strong></li>' +
    '<li><span>Matrícula</span><strong>' + esc(ed.matricula) + '</strong></li>' +
    '<li><span>Comitente</span><strong>' + esc(ed.comitente) + '</strong></li>' +
    '<li><span>Comissão</span><strong>' + esc(ed.comissao) + '</strong></li>' +
    '<li><span>Pagamento</span><strong>' + esc(ed.pagamento) + '</strong></li>' +
    '<li><span>Retirada</span><strong>' + esc(ed.retirada) + '</strong></li>' +
    '</ul></div>'
  ) : '';

  var obsTitle = 'Laudo e observações';
  var obsText = lot.obs || ex.laudo;
  var descText = lot.desc ||
    (lot.title + ' (' + lot.year + '), ' + lot.km + ', localizado em ' + lot.city + '. ' +
     'Lote da Freitas Leilões, com laudo e fotos ilustrativos. ' +
     'Confira as condições completas no edital antes de ofertar.');

  document.title = 'Lote ' + lot.n + ' — ' + lot.title + ' | Freitas Leilões';

  root.innerHTML =
  '<div class="container">' +
    '<nav class="crumbs"><a href="index.html">Início</a> / <a href="lotes.html">Lotes</a> / <span>Lote ' + esc(lot.n) + '</span></nav>' +
    '<div class="detail">' +
      '<div class="detail__media">' +
        '<div class="gallery gallery--' + esc(lot.media) + '">' +
          '<img class="gallery__img" id="d-main" fetchpriority="high" src="' + esc(photos[0]) + '" alt="' + esc(lot.title) + '">' +
          '<div class="gallery__tools">' +
            '<button type="button" class="gallery__tool" data-fav="' + esc(lot.id) + '" aria-pressed="false" aria-label="Favoritar lote ' + esc(lot.n) + '" title="Favoritar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8Z"/></svg></button>' +
            '<button type="button" class="gallery__tool" id="d-share" aria-label="Compartilhar lote" title="Compartilhar"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6l6.8-4M8.6 13.4l6.8 4"/></svg></button>' +
          '</div>' +
          '<span class="lot__tag">Lote ' + esc(lot.n) + '</span>' +
          '<button class="gallery__nav gallery__nav--prev" aria-label="Foto anterior" title="Foto anterior"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>' +
          '<button class="gallery__nav gallery__nav--next" aria-label="Próxima foto" title="Próxima foto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>' +
        '</div>' +
        '<div class="thumbs" id="d-thumbs">' + thumbs + '</div>' +
        '<div class="quickactions">' +
          '<a class="quickaction" href="edital?id=' + esc(lot.id) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg><span>Regulamento</span></a>' +
          '<a class="quickaction" href="mailto:?subject=' + encodeURIComponent('Lote ' + lot.n + ' — ' + lot.title) + '&body=' + encodeURIComponent('Olá! Gostaria de mais informações sobre o lote ' + lot.n + ' — ' + lot.title + '.') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/></svg><span>Enviar por e-mail</span></a>' +
          '<button type="button" class="quickaction" id="d-print"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg><span>Imprimir página</span></button>' +
        '</div>' +
      '</div>' +
      '<div class="detail__content">' +
        '<div class="detail__info">' +
          '<p class="detail__auction">' + esc(lot.auction) + '</p>' +
          '<h1>Lote ' + esc(lot.n) + ' — ' + esc(lot.title) + '</h1>' +
          '<p class="detail__sub">' + esc(lot.catLabel) + ' · ' + esc(lot.year) + ' · ' + esc(lot.km) + ' · ' + esc(lot.city) + '</p>' +
          '<div class="bidbox">' +
            '<div class="bidbox__top">' +
              '<div class="bidbox__col"><div class="bidbox__val" id="d-base">' + window.NL_BRL(Number(lot.basePrice || lot.price) || 0) + '</div><div class="bidbox__sub">Lance Inicial</div></div>' +
              '<div class="bidbox__col"><div class="bidbox__val" id="d-inc">R$ 500,00</div><div class="bidbox__sub">Incremento Mínimo</div></div>' +
            '</div>' +
            '<div class="bidbox__card">' +
              '<div class="bidbox__card-label">Maior lance:</div>' +
              '<div class="bidbox__price" id="d-price">' + window.NL_BRL(Number(lot.price) || 0) + '</div>' +
              '<table class="bidbox__detail"><tbody>' +
                '<tr><th>Apelido:</th><td id="d-last">' + (lot.bids ? '—' : 'Nenhum lance') + '</td></tr>' +
                '<tr><th>Data:</th><td id="d-last-date">—</td></tr>' +
                '<tr><th>Lance:</th><td>Manual</td></tr>' +
                '<tr><td colspan="2"><button type="button" class="bidbox__link" id="d-show-history">Ver últimos lances</button></td></tr>' +
              '</tbody></table>' +
            '</div>' +
            '<div class="bidbox__card">' +
              '<div class="bidbox__status-label" id="d-status">Aberto para lances</div>' +
              '<div class="bidbox__countdown">Encerra em <strong id="d-countdown" class="countdown">--:--:--</strong> · <span class="views" id="d-views">—</span></div>' +
              '<div class="bidbox__row"><label class="bidbox__label" for="d-amount">Seu lance</label></div>' +
              '<div class="bidbox__row">' +
                '<div class="bidamount">' +
                  '<button type="button" class="bidamount__step" data-dir="-1" aria-label="Diminuir lance">−</button>' +
                  '<input id="d-amount" type="text" inputmode="numeric" autocomplete="off" aria-label="Valor do lance">' +
                  '<button type="button" class="bidamount__step" data-dir="1" aria-label="Aumentar lance">+</button>' +
                '</div>' +
              '</div>' +
              '<div class="bidbox__row"><p class="bidbox__hint" id="d-amount-hint">Lance mínimo: —</p></div>' +
              '<div class="bidbox__row bidbox__cta"><button type="button" class="btn btn--primary btn--pulse btn--block" id="d-bid">Dar lance</button></div>' +
              '<div class="bidbox__row"><p class="bidbox__note" id="d-note" role="status" aria-live="polite"></p></div>' +
            '</div>' +
          '</div>' +
          '<ul class="specs">' + specsHTML + '</ul>' +
        '</div>' +
        '<div class="detail__history">' +
          '<h2>Histórico de lances</h2>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>Participante</th><th>Valor</th><th>Quando</th></tr></thead><tbody id="bid-history"></tbody></table></div>' +
        '</div>' +
        '<div class="detail__desc">' +
          '<h2>Descrição</h2>' +
          '<p>' + esc(descText) + '</p>' +
          '<h3 style="color:var(--navy);font-size:1.05rem;margin:1.2rem 0 .3rem">' + obsTitle + '</h3>' +
          '<p>' + esc(obsText) + '</p>' +
        '</div>' +
        '<div class="detail__banner">' +
          '<div class="promo-banner">' +
            '<div class="promo-banner__accent"></div>' +
            '<div class="promo-banner__body">' +
              '<strong class="promo-banner__title">Freitas Leilões</strong>' +
              '<p class="promo-banner__text">Arremate com segurança. Leilões judiciais e extrajudiciais com transparência e as melhores oportunidades do mercado.</p>' +
              '<a href="lotes" class="btn btn--sm" style="background:#fbbf24;color:var(--navy);border:none;font-weight:700">Ver todos os lotes</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
        (editalHTML ? '<div class="detail__edital">' + editalHTML + '</div>' : '') +
        '<div class="detail__banner">' +
          '<div class="promo-banner promo-banner--alt">' +
            '<div class="promo-banner__accent"></div>' +
            '<div class="promo-banner__body">' +
              '<strong class="promo-banner__title">Precisa de ajuda?</strong>' +
              '<p class="promo-banner__text">Nossa equipe está pronta para te orientar em todo o processo de arrematação. Entre em contato pelo WhatsApp.</p>' +
              '<a href="https://wa.me/5511947261786?text=Ol%C3%A1!%20Vim%20pelo%20site%20e%20gostaria%20de%20atendimento." target="_blank" class="btn btn--sm" style="background:#25d366;color:#fff;border:none;font-weight:700">Falar no WhatsApp</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="detail__location">' +
          '<h2>Localização</h2>' +
          '<p style="margin:0 0 .8rem;color:var(--ink-soft)"><svg style="vertical-align:middle;margin-right:.4rem" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>Av. Juscelino Kubitschek de Oliveira, 1360 — Santa Bárbara d\'Oeste / SP</p>' +
          '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3679.5!2d-47.4145!3d-22.7545!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94c89ae06b1b7b7d%3A0x0!2sAv.+Juscelino+Kubitschek+de+Oliveira%2C+1360+-+Santa+B%C3%A1rbara+d\'Oeste%2C+SP!5e0!3m2!1spt-BR!2sBR!4v1" width="100%" height="300" style="border:0;border-radius:8px" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>' +
          '<a href="https://www.google.com/maps/search/Av.+Juscelino+Kubitschek+de+Oliveira+1360+Santa+Barbara+d+Oeste+SP" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:.4rem;margin-top:.6rem;font-size:.9rem;color:var(--navy);font-weight:600">Abrir no Google Maps <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg></a>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

// ---- Ligações da página (todas protegidas) ----
var timers = [];
function every(fn, ms) { timers.push(setInterval(fn, ms)); }
function clearTimers() {
  for (var i = 0; i < timers.length; i++) clearInterval(timers[i]);
  timers = [];
}

function wire() {
  clearTimers();
  var photos = (lot.photos && lot.photos.length) ? lot.photos : [window.NL_IMG_FOR(lot)];
  var mainImg = document.getElementById('d-main');
  var thumbsWrap = document.getElementById('d-thumbs');
  var curIndex = 0;

  function showIndex(idx) {
    if (!mainImg || !photos.length) return;
    if (idx < 0) idx = 0;
    if (idx >= photos.length) idx = photos.length - 1;
    curIndex = idx;
    mainImg.src = photos[idx];
    mainImg.alt = photos.length > 1 ? lot.title + ' — foto ' + (idx + 1) + ' de ' + photos.length : lot.title;
    if (thumbsWrap) {
      Array.prototype.forEach.call(thumbsWrap.querySelectorAll('[data-src]'), function (s, i) {
        s.classList.toggle('is-active', i === idx);
        if (i === idx) s.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      });
    }
  }

  if (thumbsWrap && mainImg) {
    Array.prototype.forEach.call(thumbsWrap.querySelectorAll('[data-src]'), function (el) {
      function pick() {
        var src = el.getAttribute('data-src');
        if (!src) return;
        mainImg.src = src;
        var idx = Array.prototype.indexOf.call(thumbsWrap.querySelectorAll('[data-src]'), el);
        if (idx >= 0) curIndex = idx;
        Array.prototype.forEach.call(thumbsWrap.querySelectorAll('[data-src]'), function (s) {
          s.classList.remove('is-active');
        });
        el.classList.add('is-active');
      }
      el.addEventListener('click', pick);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
      });
    });
  }

  var prev = document.querySelector('.gallery__nav--prev');
  var next = document.querySelector('.gallery__nav--next');
  if (prev) prev.addEventListener('click', function () { showIndex(curIndex - 1); });
  if (next) next.addEventListener('click', function () { showIndex(curIndex + 1); });

  var share = document.getElementById('d-share');
  if (share) share.addEventListener('click', function () {
    var url = location.href;
    if (navigator.share) {
      navigator.share({ title: 'Lote ' + lot.n + ' — ' + lot.title, url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () {
        if (window.NLToast) window.NLToast('Link copiado.', 'ok');
      }, function () {});
    }
  });

  var print = document.getElementById('d-print');
  if (print) print.addEventListener('click', function () { window.print(); });

  // Contagem regressiva
  var cdEl = document.getElementById('d-countdown');
  if (cdEl) {
    function parseEnds(str) {
      if (!str) return 0;
      var ms = 0;
      var d = String(str).match(/(\d+)\s*d/);
      var h = String(str).match(/(\d+)\s*h/);
      var m = String(str).match(/(\d+)\s*m/);
      if (d) ms += parseInt(d[1], 10) * 86400000;
      if (h) ms += parseInt(h[1], 10) * 3600000;
      if (m) ms += parseInt(m[1], 10) * 60000;
      return ms;
    }
    function pad2(n) { return String(n).padStart(2, '0'); }
    function fmt(ms) {
      var s = Math.floor(ms / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      return (d > 0 ? d + 'd ' : '') + pad2(h) + ':' + pad2(m) + ':' + pad2(s);
    }
    var endTime = Number(lot.endsAt) || (Date.now() + parseEnds(lot.ends));
    function tick() {
      var ms = endTime - Date.now();
      if (ms <= 0) { cdEl.textContent = 'Encerrado'; cdEl.classList.add('countdown--ended'); return; }
      cdEl.textContent = fmt(ms);
    }
    tick();
    every(tick, 1000);
  }

  // Visualizações (se o store tiver o recurso)
  var vEl = document.getElementById('d-views');
  function renderViews(v) {
    if (!vEl) return;
    if (!v) { vEl.textContent = '—'; return; }
    var txt = Number(v.views || 0).toLocaleString('pt-BR') + (Number(v.views) === 1 ? ' visualização' : ' visualizações');
    if (v.online > 0) {
      txt = Number(v.online).toLocaleString('pt-BR') + (Number(v.online) === 1 ? ' pessoa vendo agora' : ' pessoas vendo agora') + ' · ' + txt;
    }
    vEl.textContent = txt;
  }
  function loadViews() {
    if (!window.NLStore || typeof window.NLStore.lotViews !== 'function') return;
    try {
      window.NLStore.lotViews(lot.id).then(renderViews, function () {});
    } catch (e) {}
  }
  loadViews();
  every(loadViews, 30000);

  // Histórico de lances — chamado separadamente no boot()
  var showHistBtn = document.getElementById('d-show-history');
  if (showHistBtn) {
    showHistBtn.addEventListener('click', function () {
      var hist = document.getElementById('bid-history');
      if (hist) hist.closest('.detail__history').scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Preço/lances ao vivo
  var current = Number(lot.price) || 0;
  var step = Number(lot.increment) || Math.max(100, Math.round(current * 0.01 / 100) * 100);

  function applyLot(fresh) {
    if (!fresh) return;
    var bidsEl = document.getElementById('d-bids');
    if (bidsEl && fresh.bids != null) bidsEl.textContent = fresh.bids;
    if (Number(fresh.price) !== current) {
      current = Number(fresh.price) || 0;
      var priceEl = document.getElementById('d-price');
      if (priceEl) priceEl.textContent = window.NL_BRL(current);
      syncAmount(false);
    }
  }

  if (window.NLStore && typeof window.NLStore.watchLot === 'function') {
    try {
      window.NLStore.watchLot(lot.id, function (fresh) { applyLot(fresh); loadHistory(); });
    } catch (e) {}
    every(function () {
      if (document.hidden || typeof window.NLStore.refreshLot !== 'function') return;
      try { window.NLStore.refreshLot(lot.id).then(applyLot, function () {}); } catch (e) {}
    }, 20000);
  }

  // Painel de lance
  var amountEl = document.getElementById('d-amount');
  var amountHint = document.getElementById('d-amount-hint');
  var btn = document.getElementById('d-bid');
  var note = document.getElementById('d-note');

  function minBid() { return current + step; }
  function amountValue() {
    var digits = String(amountEl ? amountEl.value : '').replace(/\D/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }
  function updateBidLabel() {
    if (!btn) return;
    var value = amountEl ? amountValue() : 0;
    if (!amountEl || value < minBid()) value = minBid();
    btn.textContent = 'Dar lance de ' + window.NL_BRL(value);
  }
  function syncAmount(reset) {
    if (!amountEl) return;
    var min = minBid();
    if (reset || !amountEl.value || amountValue() < min) amountEl.value = min.toLocaleString('pt-BR');
    if (amountHint) amountHint.textContent = 'Lance mínimo: ' + window.NL_BRL(min);
    updateBidLabel();
  }

  if (amountEl) {
    amountEl.addEventListener('input', function () {
      amountEl.value = amountEl.value.replace(/\D/g, '');
    });
    amountEl.addEventListener('blur', function () {
      var v = amountValue();
      if (v) amountEl.value = v.toLocaleString('pt-BR');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.bidamount__step'), function (b) {
      b.addEventListener('click', function () {
        var v = amountValue() || minBid();
        v += parseInt(b.getAttribute('data-dir'), 10) * step;
        if (v < minBid()) v = minBid();
        amountEl.value = v.toLocaleString('pt-BR');
        updateBidLabel();
      });
    });
    syncAmount(false);
  }

  if (btn) {
    btn.addEventListener('click', function () {
      if (window.NLAuth && !window.NLAuth.current()) {
        if (note) note.textContent = 'Você precisa entrar na sua conta para dar lances.';
        setTimeout(function () { location.href = 'login?next=' + encodeURIComponent('lote?id=' + lot.id); }, 1200);
        return;
      }
      var amount = amountValue();
      if (amount < minBid()) {
        if (note) note.textContent = 'O lance mínimo é ' + window.NL_BRL(minBid()) + '.';
        if (amountEl) amountEl.focus();
        return;
      }
      if (!window.NLStore || typeof window.NLStore.placeBid !== 'function') {
        if (note) note.textContent = 'Lances indisponíveis no momento. Tente novamente mais tarde.';
        return;
      }
      btn.disabled = true;
      if (note) note.textContent = 'Enviando lance…';
      window.NLStore.placeBid(lot.id, amount).then(function (r) {
        btn.disabled = false;
        if (!r || !r.ok) {
          if (note) note.textContent = (r && r.error) || 'Não foi possível registrar o lance.';
          return;
        }
        applyLot(r.lot);
        syncAmount(true);
        if (note) note.textContent = 'Lance registrado: ' + window.NL_BRL(r.amount) + '.';
        loadHistory();
      }, function () {
        btn.disabled = false;
        if (note) note.textContent = 'Não foi possível registrar o lance.';
      });
    });
  }
}

// Histórico de lances
function renderHistory(list) {
  var last = document.getElementById('d-last');
  var lastDate = document.getElementById('d-last-date');
  var priceEl = document.getElementById('d-price');
  var tb = document.getElementById('bid-history');
  if (list && list.length) {
    var top = list[0];
    if (last) last.textContent = top.userLabel;
    if (lastDate) lastDate.textContent = new Date(top.time).toLocaleDateString('pt-BR') + ' ' + new Date(top.time).toLocaleTimeString('pt-BR');
    if (priceEl) priceEl.textContent = window.NL_BRL(top.amount);
  } else {
    if (last) last.textContent = 'Nenhum lance';
    if (lastDate) lastDate.textContent = '—';
  }
  if (!tb) return;
  tb.innerHTML = (list && list.length)
    ? list.map(function (b) {
        return '<tr><td>' + esc(b.userLabel) + '</td><td>' + window.NL_BRL(b.amount) + '</td><td>' +
          new Date(b.time).toLocaleDateString('pt-BR') + '</td></tr>';
      }).join('')
    : '<tr><td colspan="3" class="muted">Ainda não há lances para este lote. Seja o primeiro.</td></tr>';
}
function loadHistory() {
  if (!lot || !lot.id) return;
  // Se já houver lances reais (do Supabase), não misturar com fictícios
  if (window._nlHasRealBids) return;
  var importedRows = (window.NL_IMPORTED_BIDS && window.NL_IMPORTED_BIDS[String(lot.id)]) || [];
  if (importedRows.length) {
    var rows = importedRows.map(function (b) {
      return { userLabel: b[0], amount: Number(b[1]), time: Date.parse(b[2]) };
    }).sort(function (a, b) { return b.time - a.time; });
    renderHistory(rows);
  }
}

// A página nunca fica em branco: mostra "Carregando lote…" e renderiza com os
// dados reais (fotos, descrição, edital) assim que o NLStore termina de carregar.
// Se o Supabase demorar, um limite de segurança renderiza o que já houver.
function boot() {
  var fresh = getLot();
  if (!fresh) return;
  lot = fresh;
  render();
  try { wire(); } catch (e) {
    if (window.console && console.warn) console.warn('lote.js wire:', e);
  }
  try { loadHistory(); } catch (e2) {
    if (window.console && console.warn) console.warn('lote.js loadHistory:', e2);
  }
}

boot();
if (window.NLStore && window.NLStore.ready && typeof window.NLStore.ready.then === 'function') {
  window.NLStore.ready.then(function () {
    boot();
    if (window.NLLoader) window.NLLoader.hide();
  }, function () {
    if (window.NLLoader) window.NLLoader.hide();
  });
}
setTimeout(function () { try { loadHistory(); } catch (e) {} }, 500);
setTimeout(function () { try { loadHistory(); } catch (e) {} }, 1500);
})();
