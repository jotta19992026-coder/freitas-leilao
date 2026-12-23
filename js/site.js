// Leilões Freitas — cabeçalho/rodapé compartilhados + utilidades. Injetado em todas as páginas.
(function () {
  'use strict';

  var MARCA = 'Leilões Freitas';

  var LOGO = '<img class="brand__logo" src="images/logo-freitas-f.png" alt="Leilões Freitas" width="43" height="48">';
  var LOGO_LIGHT = '<img class="brand__logo brand__logo--light" src="images/logo-freitas-f.png" alt="Leilões Freitas" width="43" height="48">';

  // Contato institucional (usado no cabeçalho, rodapé e contrato).
  var CONTATO = {
    telefone: '(11) 94726-1786',
    telefoneHref: '+5511947261786',
    email: 'atendimento@freitasleiloes.com.br',
    site: 'https://freitasleiloes.com.br'
  };
  window.NL_CONTATO = CONTATO;

  /* ---- Favoritos (localStorage, sem login) ---- */
  var FAV_KEY = 'nl_favoritos_v1';
  function favIds() {
    try {
      var raw = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
      return Array.isArray(raw) ? raw.map(Number) : [];
    } catch (e) { return []; }
  }
  function saveFavs(ids) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(ids)); } catch (e) {}
  }
  window.NLFavorites = {
    list: favIds,
    has: function (id) { return favIds().indexOf(Number(id)) > -1; },
    toggle: function (id) {
      var n = Number(id);
      var ids = favIds();
      var i = ids.indexOf(n);
      if (i > -1) ids.splice(i, 1); else ids.push(n);
      saveFavs(ids);
      return ids.indexOf(n) > -1;
    },
    count: function () { return favIds().length; }
  };

  /* ---- Toast flutuante ---- */
  window.NLToast = function (msg, kind) {
    var box = document.querySelector('.nl-toasts');
    if (!box) {
      box = document.createElement('div');
      box.className = 'nl-toasts';
      document.body.appendChild(box);
    }
    var el = document.createElement('div');
    el.className = 'nl-toast' + (kind ? ' nl-toast--' + kind : '');
    el.textContent = msg;
    box.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('nl-toast--on'); });
    setTimeout(function () {
      el.classList.remove('nl-toast--on');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
    }, 2800);
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; });
  }

  window.NLSponsorBadge = function () { return ''; };
  window.NLFillSponsors = function () {};

  // Agenda compartilhada (home e leiloes.html): agrupa os lotes por leilão e monta os cards
  // sempre a partir das datas atuais do banco — o painel admin altera e o site acompanha.
  var EVENT_STATUS = { open: 'Aberto para lances', closed: 'Encerrado' };
  window.NL_EVENT_LIST = function (lots, limit, onlyUpcoming) {
    var groups = {};
    (lots || []).forEach(function (l) {
      var key = l.auctionNum != null ? 'n:' + l.auctionNum : 'l:' + (l.auction || l.id);
      var g = groups[key];
      if (!g) g = groups[key] = { num: l.auctionNum, lots: [], cats: {} };
      g.lots.push(l);
      g.cats[l.cat] = (g.cats[l.cat] || 0) + 1;
    });
    var list = Object.keys(groups).map(function (k) {
      var g = groups[k];
      g.lot = g.lots[0];
      g.di = window.NL_DATEINFO(g.lot);
      g.cat = Object.keys(g.cats).sort(function (a, b) { return g.cats[b] - g.cats[a]; })[0];
      g.mixed = Object.keys(g.cats).length > 1;
      return g;
    }).sort(function (a, b) {
      return a.di.sortKey - b.di.sortKey || (Number(a.num) || 0) - (Number(b.num) || 0);
    });
    if (onlyUpcoming) list = list.filter(function (g) { return g.di.status.k !== 'closed'; });
    if (limit) list = list.slice(0, limit);
    if (!list.length) return '';

    return list.map(function (g, i) {
      var status = g.di.status;
      var label = (!g.mixed && window.NL_CATS && window.NL_CATS[g.cat]) ? window.NL_CATS[g.cat].label : 'Itens';
      var meta = (g.num != null ? 'Leilão ' + g.num + ' · ' : '') + g.lots.length + ' ' + label;
      // Horário do evento: início (auction_time) e fim (maior ends_at do grupo).
      var ends = g.lots.map(function (l) { return Number(l.endsAt) || 0; }).filter(Boolean);
      var endTxt = '';
      if (ends.length) {
        try {
          endTxt = new Date(Math.max.apply(null, ends)).toLocaleTimeString('pt-BR', {
            hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo'
          });
        } catch (e) { endTxt = ''; }
      }
      var timeTxt = g.di.time + (endTxt ? ' – ' + endTxt : '');
      var href = 'lotes?date=' + encodeURIComponent(g.di.dm) + (g.mixed ? '' : '&cat=' + encodeURIComponent(g.cat));
      return '<a class="event' + (status.k === 'closed' ? ' event--closed' : '') + '" href="' + href + '">' +
        '<span class="event__date">' + g.di.dm + '<span class="event__day">' + g.di.weekday + '</span></span>' +
        '<div class="event__info">' +
          '<strong class="event__title">' + (EVENT_STATUS[status.k] || 'Aberto para lances') + '</strong>' +
          '<span class="event__meta">' + esc(meta) + '</span>' +
          '<span class="event__time">' + esc(timeTxt) + '</span>' +
        '</div></a>';
    }).join('');
  };

  function navLinks() {
    return [
      ['index.html', 'Início'],
      ['leiloes.html', 'Leilões'],
      ['lotes.html', 'Lotes'],
      ['edital.html', 'Edital'],
      ['como-funciona.html', 'Como funciona'],
      ['faq.html', 'FAQ'],
      ['sobre.html', 'Sobre'],
      ['contato.html', 'Contato'],
      ['Blog F/', 'Blog']
    ].map(function (l) { return '<a href="' + l[0] + '">' + l[1] + '</a>'; }).join('');
  }

  function authArea() {
    var u = window.NLAuth && window.NLAuth.current();
    if (u) {
      return '<a class="btn btn--ghost" href="minha-conta.html">Minha conta</a>' +
             '<a class="btn btn--primary" href="#" data-logout>Sair</a>';
    }
    return '<a class="btn btn--ghost" href="login.html">Entrar</a>' +
           '<a class="btn btn--primary" href="cadastro.html">Cadastrar</a>';
  }

  function accountIcon() {
    var u = window.NLAuth && window.NLAuth.current();
    var href = u ? 'minha-conta.html' : 'login.html';
    var label = u ? ('Minha conta - ' + u.name) : 'Entre ou cadastre-se';
    var text = u ? 'Minha conta' : 'Entre ou cadastre-se';
    var classes = 'brand__account' + (u ? ' brand__account--user' : '');
    return '<a class="' + classes + '" href="' + href + '" aria-label="' + label + '" title="' + label + '">' +
      '<span class="brand__account-ico">' +
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>' +
      (u ? '<span class="brand__account-dot"></span>' : '') + '</span>' +
      '<span class="brand__account-text">' + text + '</span></a>';
  }

  function headerHTML() {
    return '<div class="topbar"><div class="container topbar__inner">' +
      '<span>Atendimento seg. a sex. das 8h às 18h</span>' +
      '<div class="topbar__links"><a href="contato.html">Central ' + CONTATO.telefone + '</a>' +
      '<a href="como-funciona.html">Como funciona</a></div></div></div>' +
      '<header class="header" id="inicio"><div class="container header__inner">' +
      '<a class="brand" href="index.html" aria-label="' + MARCA + ' — início">' + LOGO + '</a>' +
      '<nav class="nav" aria-label="Principal">' + navLinks() + '</nav>' +
      accountIcon() +
      '<button class="nav-toggle" aria-label="Abrir menu" aria-expanded="false">' +
      '<span></span><span></span><span></span></button></div></header>';
  }

  // Faixa de selos logo acima do rodapé.
  function trustHTML() {
    return '<img src="images/selos/leilao-seguro.webp" alt="Leilão Seguro" width="260" height="44" loading="lazy" decoding="async">' +
      '<img src="images/selos/ssl-site-seguro.webp" alt="SSL — Certificado Site Seguro" width="198" height="88" loading="lazy" decoding="async">';
  }

  // Endereço da sede (usado no mapa, no rodapé e no contrato).
  var ENDERECO = {
    rua: 'Av. Juscelino Kubitschek de Oliveira, 1360',
    bairro: 'Centro',
    cidade: 'Santa Bárbara d\'Oeste — SP',
    cep: '13450-561',
    lat: -22.7545,
    lng: -47.4145
  };
  var STREETVIEW_SRC = 'https://www.google.com/maps?q=Av+Juscelino+Kubitschek+de+Oliveira+1360+Santa+Barbara+d+Oeste+SP+Brasil&output=embed';
  var MAPS_LINK = 'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Av. Juscelino Kubitschek de Oliveira, 1360, Santa Bárbara d\'Oeste, SP');

  function footerHTML() {
    return '' +
      '<section class="trustbar" aria-label="Selos de segurança"><div class="container trustbar__inner">' +
      '<span class="trustbar__label">Ambiente seguro e verificado</span>' + trustHTML() + '</div></section>' +
      '<footer class="footer"><div class="container footer__grid">' +
      '<div class="footer__col"><a class="brand brand--light" href="index.html">' + LOGO_LIGHT +
      '<span class="brand__name"><span class="brand__name-main">Freitas</span><span class="brand__name-sub">Leilões</span></span></a>' +
      '<p class="footer__muted">Leilões online com transparência e procedência.</p></div>' +
      '<div class="footer__col"><h4>Localização</h4>' +
      '<p class="footer__muted"><a href="index.html#onde-estamos">' + esc(ENDERECO.rua) + ' — ' + esc(ENDERECO.bairro) + '</a><br>' +
      '<a href="index.html#onde-estamos">' + esc(ENDERECO.cidade) + ', ' + esc(ENDERECO.cep) + '</a></p>' +
      '<h4>Horário</h4><p class="footer__muted">Seg. a sex., das 8h às 18h</p></div>' +
      '<div class="footer__col"><h4>Contato</h4><p class="footer__muted">' +
      '<a href="mailto:' + CONTATO.email + '">' + CONTATO.email + '</a><br>' +
      '<a href="tel:' + CONTATO.telefoneHref + '">' + CONTATO.telefone + '</a><br>' +
      '<a href="https://wa.me/' + CONTATO.telefoneHref + '?text=Ol%C3%A1!%20Vim%20pelo%20site%20e%20gostaria%20de%20atendimento%20sobre%20os%20leil%C3%B5es." target="_blank" rel="noopener">WhatsApp ' + CONTATO.telefone + '</a></p></div>' +
      '<div class="footer__col"><h4>Informações</h4><ul class="footer__links">' +
      '<li><a href="sobre.html">Quem somos</a></li>' +
      '<li><a href="como-funciona.html">Como funciona</a></li>' +
      '<li><a href="edital.html">Edital do leilão</a></li>' +
      '<li><a href="faq.html">Perguntas frequentes</a></li>' +
      '<li><a href="Blog F/">Blog</a></li>' +
      '</ul></div>' +
      '<div class="footer__col"><h4>Legal</h4><ul class="footer__links">' +
      '<li><a href="politicas.html#privacidade">Política de privacidade</a></li>' +
      '<li><a href="politicas.html#termos">Termos de uso</a></li>' +
      '<li><a href="politicas.html#cookies">Política de cookies</a></li>' +
      '<li><a href="politicas.html#lgpd">LGPD</a></li>' +
      '</ul></div></div>' +
      '<div class="footer__bottom"><div class="container">' +
      '<p>© <span id="year"></span> ' + MARCA + '. Todos os direitos reservados. · <a href="admin-login.html">Área administrativa</a></p>' +
      '</div></div></footer>' +
      '<button class="to-top" id="to-top" aria-label="Voltar ao topo" title="Voltar ao topo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 15l-6-6-6 6"/></svg></button>' +
      '<a class="whatsapp" href="https://wa.me/' + CONTATO.telefoneHref + '?text=Ol%C3%A1!%20Vim%20pelo%20site%20e%20gostaria%20de%20atendimento%20sobre%20os%20leil%C3%B5es." target="_blank" rel="noopener" aria-label="Falar no WhatsApp">' +
      '<img src="images/whatsapp-icon.png" width="48" height="48" alt="WhatsApp"></a>' +
      '';
  }

  function mount(id, html) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function wire() {
    // ano
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();

    // Favoritar (coração) — vale para qualquer página que tenha o botão.
    document.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-fav]');
      if (!btn || !window.NLFavorites) return;
      e.preventDefault();
      var id = btn.getAttribute('data-fav');
      var on = window.NLFavorites.toggle(id);
      document.querySelectorAll('[data-fav="' + id + '"]').forEach(function (b) {
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      window.NLToast(on ? 'Lote salvo nos favoritos.' : 'Lote removido dos favoritos.', 'ok');
    });

    // botão voltar ao topo
    var toTop = document.getElementById('to-top');
    if (toTop) {
      window.addEventListener('scroll', function () {
        toTop.classList.toggle('is-visible', window.scrollY > 400);
      });
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // menu mobile
    var header = document.querySelector('.header');
    var toggle = document.querySelector('.nav-toggle');
    if (toggle && header) {
      toggle.addEventListener('click', function () {
        var open = header.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
      });
    }

    // logout
    document.querySelectorAll('[data-logout]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var done = function () { location.href = 'index.html'; };
        if (window.NLAuth) window.NLAuth.logout().then(done, done); else done();
      });
    });

    // destaca a página atual no menu
    // Na Vercel (cleanUrls) a URL vem sem ".html" (ex.: /lotes); normaliza para comparar com os links.
    var path = location.pathname.split('/').pop() || 'index.html';
    if (path.indexOf('.') < 0) path += '.html';
    document.querySelectorAll('.nav a').forEach(function (a) {
      if (a.getAttribute('href') === path) a.classList.add('is-current');
    });

    // cookies — carregado via cookies.js injetado em init()
  }

  function effects() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce || !('IntersectionObserver' in window)) return;

    // Números das estatísticas contam uma única vez, ao entrar na tela.
    setTimeout(function () {
      var nums = [].slice.call(document.querySelectorAll('.stats .stat strong'));
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); }
        });
      }, { threshold: 0.5 });
      nums.forEach(function (n) { cio.observe(n); });
    }, 0);

    function countUp(el) {
      var target = parseInt((el.textContent || '').replace(/\D/g, ''), 10) || 0;
      var dur = 900, start = null;
      function tick(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        el.textContent = Math.round(target * p);
        if (p < 1) requestAnimationFrame(tick); else el.textContent = target;
      }
      requestAnimationFrame(tick);
    }
  }

  // Visualizações para o painel admin (função track_view, migração 003). Falha em silêncio.
  function trackView() {
    var supa = window.NLSupa;
    if (!supa) return;
    var vid = null;
    try {
      vid = localStorage.getItem('nl_vid');
      if (!vid) { vid = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem('nl_vid', vid); }
    } catch (e) {}
    var lotId = /lote(\.html)?$/.test(location.pathname) ? parseInt(new URLSearchParams(location.search).get('id'), 10) : NaN;
    var path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
    supa.rpc('track_view', { p_path: path, p_lot_id: isNaN(lotId) ? null : lotId, p_visitor: vid })
      .then(function () {}, function () {});
  }

  // ---- Page loader ----
  var _nlLoaderEl = null;
  var _nlLoaderTimer = null;
  function _createLoader() {
    var ex = document.getElementById('nl-page-loader');
    if (ex) { _nlLoaderEl = ex; return ex; }
    var el = document.createElement('div');
    el.id = 'nl-page-loader';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<img class="nl-loader__logo" src="images/logo-freitas-f.png" alt="" width="76" height="84">' +
      '<div class="nl-loader__dots"><span></span><span></span><span></span></div>';
    document.body.insertBefore(el, document.body.firstChild);
    _nlLoaderEl = el;
    return el;
  }
  window.NLLoader = {
    show: function (maxMs) {
      var el = _createLoader();
      el.classList.remove('nl-hidden');
      clearTimeout(_nlLoaderTimer);
      if (maxMs) _nlLoaderTimer = setTimeout(window.NLLoader.hide, maxMs);
    },
    hide: function () {
      clearTimeout(_nlLoaderTimer);
      var el = _nlLoaderEl;
      if (!el) return;
      _nlLoaderEl = null;
      el.classList.add('nl-hidden');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 450);
    }
  };

  function loadCookies() {
    var s = document.createElement('script');
    s.src = 'js/cookies.js?v=103';
    document.body.appendChild(s);
  }

  function init() {
    mount('site-header', headerHTML());
    mount('site-footer', footerHTML());
    if (window.NLFillSponsors) window.NLFillSponsors();
    wire();
    effects();
    trackView();
    loadCookies();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
