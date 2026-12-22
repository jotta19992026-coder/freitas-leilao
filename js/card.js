// Freitas Leilões — componente de card de lote (usado na home e na listagem).
// Visual alinhado às capturas de referência: ícones no topo, situação,
// lance inicial/atual, texto auxiliar, leilão e data/hora.
(function () {
  'use strict';

  // Badge de situação (Retomado / Sinistrado / etc).
  function statusBadge(lot) {
    var sit = (lot && lot.situacao) || '';
    var k = sit.toLowerCase().indexOf('sinist') >= 0 ? 'sinistrado' :
            sit.toLowerCase().indexOf('retom') >= 0 ? 'retomado' : '';
    if (!k) return '';
    return '<span class="lot__status lot__status--' + k + '">' + esc(sit) + '</span>';
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  // Breve descrição do lote (usada no card compacto da home no mobile).
  function briefOf(lot) {
    var t = String(lot.desc || '').trim();
    if (t) {
      if (t.length > 90) t = t.slice(0, 90).replace(/\s+\S*$/, '') + '…';
      return t;
    }
    var parts = [lot.year, lot.km, lot.city].filter(function (v) {
      return v && v !== '—' && v !== '-' && !/não informado|consultar edital/i.test(String(v));
    });
    return parts.join(' · ') || lot.catLabel || '';
  }

  // Monta o card no padrão da referência.
  // opts.home: na página inicial o chip do lance ilustrativo vira o nº do lote
  // e o logo Safra entra ao lado do valor.
  window.NLCard = function (lot, opts) {
    var di = window.NL_DATEINFO(lot);
    var auctionName = String(lot.auction || '').replace(/\s*—\s*\d{2}\/\d{2}.*$/, '');
    var lanceTipo = lot.bids && lot.bids > 0 ? 'Lance atual' : 'Lance inicial';
    var lanceTexto = lot.bids && lot.bids > 0
      ? 'De: ' + (lot.topUser || '——')
      : 'Seja o primeiro a dar o lance';
    var sit = lot.situacao || '';
    return '<article class="lot lot--' + di.status.k + '" data-cat="' + lot.cat + '">' +
      '<div class="lot__top">' +
      '<div class="lot__id"><span class="lot__idnum">Lote ' + lot.n + '</span>' +
      (sit ? '<span class="lot__cond">' + esc(sit) + '</span>' : '') + '</div>' +
      '</div>' +
      '<a class="lot__media lot__media--' + lot.media + '" href="lote?id=' + lot.id + '" data-lot-id="' + lot.id + '">' +
      '<img class="lot__img" src="' + window.NL_IMG_FOR(lot) + '" alt="' + lot.title + '" loading="lazy" decoding="async">' +
      '<span class="lot__badge lot__badge--' + di.status.k + '">' + di.status.l + '</span>' +
      statusBadge(lot) +
      '</a>' +
      '<div class="lot__body">' +
      '<div class="lot__head">' +
      '<h3><a href="lote?id=' + lot.id + '">' + lot.title + '</a></h3>' +
      '</div>' +
      '<p class="lot__brief">' + esc(briefOf(lot)) + '</p>' +
      '<div class="lot__pricebox">' +
      '<span class="lot__pricetype">' + esc(lanceTipo) + '</span>' +
      '<span class="lot__price">' + window.NL_BRL(lot.price) + '</span>' +
      '<span class="lot__views"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>' + (101 + ((lot.id * 7 + 13) % 900)) + '</span>' +
      (opts && opts.home
        ? '<span class="chip chip--lot">Lote ' + esc(String(lot.n)) + '</span>'
        : (lot.demoPrice ? ' <span class="chip chip--demo">ilustrativo</span>' : '')) +
      (opts && opts.home ? (window.NLSponsorBadge ? window.NLSponsorBadge(lot.n) : '') : '') +
      '</div>' +
      '<p class="lot__aux">' + esc(lanceTexto) + '</p>' +
      '<ul class="lot__facts">' +
      '<li><span>Leilão</span><strong>' + esc(auctionName) + '</strong></li>' +
      '<li><span>Data / Hora</span><strong>' + di.label + '</strong></li>' +
      '</ul>' +
      '<p class="lot__countdown" data-ends="' + (di.endsAt || '') + '" data-status="' + di.status.k + '"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> <span>' + (di.status.k === 'closed' ? 'Encerrado' : 'Encerra em breve') + '</span></p>' +
      '</div></article>';
  };

  // Troca automática das fotos dos cards visíveis, com fade e pausa no hover.
  function photosFor(id) {
    var l = window.NLStore ? window.NLStore.lot(id) : null;
    if (!l) return [];
    return (l.photos && l.photos.length) ? l.photos : (l.photo ? [l.photo] : []);
  }

  function swap(img, src) {
    var pre = new Image();
    pre.onload = function () {
      img.classList.add('is-swapping');
      window.setTimeout(function () {
        img.src = src;
        img.classList.remove('is-swapping');
      }, 190);
    };
    pre.src = src;
  }

  var state = new WeakMap();
  var seq = 0;
  var io = window.IntersectionObserver ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var st = state.get(entry.target);
      if (!st) return;
      if (entry.isIntersecting && !st.visible) {
        st.next = Math.max(st.next, Date.now() + 700 + (seq++ % 4) * 600);
      }
      st.visible = entry.isIntersecting;
    });
  }, { rootMargin: '80px' }) : null;

  function init(media, now) {
    var st = {
      pos: 0,
      visible: !io,
      hover: false,
      next: now + 1400 + (seq++ % 6) * 700
    };
    state.set(media, st);
    media.addEventListener('mouseenter', function () { st.hover = true; });
    media.addEventListener('mouseleave', function () {
      st.hover = false;
      st.next = Date.now() + 900;
    });
    if (io) io.observe(media);
    return st;
  }

  window.setInterval(function () {
    if (document.hidden) return;
    var medias = document.querySelectorAll('.lot__media[data-lot-id]');
    var now = Date.now();
    Array.prototype.forEach.call(medias, function (media) {
      var st = state.get(media) || init(media, now);
      if (!st.visible || st.hover || now < st.next) return;
      var photos = photosFor(media.getAttribute('data-lot-id'));
      if (photos.length < 2) return;
      var img = media.querySelector('.lot__img');
      if (!img) return;
      st.pos = (st.pos + 1) % photos.length;
      st.next = now + 4200;
      if (photos[st.pos] !== img.getAttribute('src')) swap(img, photos[st.pos]);
    });
  }, 700);
})();
