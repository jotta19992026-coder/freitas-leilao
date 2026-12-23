/* Blog Freitas Leilões — cabeçalho, rodapé e interações compartilhadas */
(function () {
  'use strict';

  var BASE = (function () {
    var s = document.currentScript && document.currentScript.src || '';
    var i = s.lastIndexOf('/js/');
    return i > -1 ? s.substring(0, i + 1) : '';
  })();

  var EMAIL = 'atendimento@freitasleiloes.com.br';
  var PHONE = '(11) 94726-1786';
  var PHONE_LINK = '+5511947261786';
  var WHATSAPP = 'https://wa.me/5511947261786?text=' + encodeURIComponent('Olá! Vim pelo Blog Freitas Leilões e tenho uma dúvida sobre leilões.');

  var NAV = [
    ['home', BASE + 'index.html', 'Início'],
    ['como-funciona', BASE + 'como-funciona.html', 'Como funciona'],
    ['cadastro', BASE + 'cadastro.html', 'Cadastro'],
    ['lances', BASE + 'lances-e-pagamento.html', 'Lances e pagamento'],
    ['faq', BASE + 'faq.html', 'FAQ'],
    ['artigos', BASE + 'artigos.html', 'Artigos'],
    ['sobre', BASE + 'sobre.html', 'Sobre']
  ];

  function navHTML() {
    return NAV.map(function (item) {
      return '<a href="' + item[1] + '" data-page="' + item[0] + '">' + item[2] + '</a>';
    }).join('');
  }

  function brandHTML(light) {
    return '<a class="brand' + (light ? ' brand--light' : '') + '" href="' + BASE + 'index.html" aria-label="Blog Freitas Leilões — início">' +
      '<img class="brand__logo" src="' + BASE + 'images/logo-freitas-f-azul.png" alt="Freitas Leilões" width="43" height="48">' +
      '<span class="brand__divider" aria-hidden="true"></span>' +
      '<span class="brand__text">' +
        '<span class="brand__name">Freitas Leilões</span>' +
        '<span class="brand__tag">Blog do arrematante</span>' +
      '</span></a>';
  }

  function headerHTML() {
    return '<div class="topbar"><div class="container topbar__inner">' +
        '<span>Conteúdo educativo sobre leilões online · atualizado em novembro de 2026</span>' +
        '<div class="topbar__links">' +
          '<a href="' + BASE + 'como-funciona.html">Como funciona</a>' +
          '<a href="' + BASE + 'faq.html">Perguntas frequentes</a>' +
        '</div>' +
      '</div></div>' +
      '<header class="header" id="inicio">' +
        '<div class="container header__inner">' +
          brandHTML(false) +
          '<nav class="nav" id="menu-principal" aria-label="Principal">' + navHTML() + '</nav>' +
          '<a class="btn btn--primary btn--sm header__cta" href="' + BASE + 'cadastro.html">Guia de cadastro</a>' +
          '<button class="nav-toggle" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu-principal">' +
            '<span></span><span></span><span></span>' +
          '</button>' +
        '</div>' +
      '</header>';
  }

  function trustHTML() {
    return '<img src="' + BASE + 'images/selos/leilao-seguro.webp" alt="Leilão Seguro" width="260" height="44" loading="lazy" decoding="async">' +
      '<img src="' + BASE + 'images/selos/ssl-site-seguro.webp" alt="SSL — Certificado Site Seguro" width="198" height="88" loading="lazy" decoding="async">';
  }

  function footerHTML() {
    return '<section class="trustbar" aria-label="Selos de segurança"><div class="container trustbar__inner">' +
        '<span class="trustbar__label">Informação clara para decidir com segurança</span>' + trustHTML() +
      '</div></section>' +
      '<footer class="footer">' +
        '<div class="container footer__grid">' +
          '<div class="footer__col">' +
            brandHTML(true) +
            '<p class="footer__about">Guias, artigos e respostas diretas para quem quer entender leilões online antes de participar.</p>' +
            '<p class="footer__muted">Conteúdo educativo. Não recebemos lances nem intermediamos pagamentos.</p>' +
          '</div>' +
          '<div class="footer__col">' +
            '<h4>Navegue</h4>' +
            '<ul class="footer__links">' +
              '<li><a href="' + BASE + 'index.html">Início</a></li>' +
              '<li><a href="' + BASE + 'como-funciona.html">Como funciona</a></li>' +
              '<li><a href="' + BASE + 'cadastro.html">Cadastro e documentos</a></li>' +
              '<li><a href="' + BASE + 'artigos.html">Artigos</a></li>' +
              '<li><a href="' + BASE + 'faq.html">Perguntas frequentes</a></li>' +
            '</ul>' +
          '</div>' +
          '<div class="footer__col">' +
            '<h4>Guias essenciais</h4>' +
            '<ul class="footer__links">' +
              '<li><a href="' + BASE + 'lances-e-pagamento.html">Lances e pagamento</a></li>' +
              '<li><a href="' + BASE + 'retirada-e-documentacao.html">Retirada e documentação</a></li>' +
              '<li><a href="' + BASE + 'glossario.html">Glossário do leilão</a></li>' +
              '<li><a href="' + BASE + 'sobre.html">Sobre o blog</a></li>' +
              '<li><a href="' + BASE + 'contato.html">Contato</a></li>' +
            '</ul>' +
          '</div>' +
          '<div class="footer__col">' +
            '<h4>Fale com a gente</h4>' +
            '<p class="footer__muted"><a href="mailto:' + EMAIL + '">' + EMAIL + '</a><br>' +
            '<a href="tel:' + PHONE_LINK + '">' + PHONE + '</a><br>' +
            '<a href="' + WHATSAPP + '" target="_blank" rel="noopener">WhatsApp ' + PHONE + '</a></p>' +
            '<h4>Atendimento</h4>' +
            '<p class="footer__muted">Seg. a sex., das 8h às 18h<br>Av. Juscelino Kubitschek de Oliveira, 1360<br>Santa Bárbara d\'Oeste — SP</p>' +
          '</div>' +
        '</div>' +
        '<div class="footer__bottom"><div class="container">' +
          '<p>© <span id="year"></span> Blog Freitas Leilões. Todos os direitos reservados.</p>' +
          '<p class="footer__disclaimer">Este blog tem caráter informativo. Regras, prazos, taxas e documentos variam conforme o edital e a plataforma de cada leilão. Confirme sempre as condições nos canais oficiais antes de dar um lance.</p>' +
        '</div></div>' +
      '</footer>';
  }

  function mount(id, html) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function setActiveNav() {
    var page = document.body.getAttribute('data-page') || '';
    document.querySelectorAll('.nav a[data-page]').forEach(function (a) {
      if (a.getAttribute('data-page') === page) {
        a.classList.add('is-current');
        a.setAttribute('aria-current', 'page');
      }
    });
  }

  function wireMenu() {
    var header = document.querySelector('.header');
    var toggle = document.querySelector('.nav-toggle');
    if (!header || !toggle) return;

    function close() {
      header.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menu');
    }

    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });

    document.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', close);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) close();
    });
  }

  function wireReadingBar() {
    if (!document.querySelector('.article')) return;
    var bar = document.createElement('div');
    bar.className = 'readingbar';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = pct + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  function wireFaqFilter() {
    var container = document.getElementById('faq-list');
    if (!container) return;
    var items = Array.prototype.slice.call(container.querySelectorAll('.faq__item'));
    var search = document.getElementById('faq-search');
    var chips = Array.prototype.slice.call(document.querySelectorAll('[data-faq-filter]'));
    var empty = document.getElementById('faq-empty');
    var count = document.getElementById('faq-count');
    var active = 'all';

    function apply() {
      var q = (search && search.value ? search.value : '').toLowerCase().trim();
      var visible = 0;
      items.forEach(function (item) {
        var catOk = active === 'all' || item.getAttribute('data-cat') === active;
        var textOk = !q || item.textContent.toLowerCase().indexOf(q) !== -1;
        var show = catOk && textOk;
        item.hidden = !show;
        if (show) visible++;
      });
      if (empty) empty.style.display = visible ? 'none' : 'block';
      if (count) {
        count.textContent = visible === 0
          ? 'Nenhuma pergunta encontrada'
          : visible + (visible === 1 ? ' pergunta encontrada' : ' perguntas encontradas');
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        active = chip.getAttribute('data-faq-filter') || 'all';
        chips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
        apply();
      });
    });
    if (search) search.addEventListener('input', apply);
    apply();
  }

  function wireGlossary() {
    var container = document.getElementById('glossary-list');
    if (!container) return;
    var items = Array.prototype.slice.call(container.querySelectorAll('.glossary__item'));
    var search = document.getElementById('glossary-search');
    var empty = document.getElementById('glossary-empty');
    var count = document.getElementById('glossary-count');

    function apply() {
      var q = (search && search.value ? search.value : '').toLowerCase().trim();
      var visible = 0;
      items.forEach(function (item) {
        var show = !q || item.textContent.toLowerCase().indexOf(q) !== -1;
        item.hidden = !show;
        if (show) visible++;
      });
      if (empty) empty.style.display = visible ? 'none' : 'block';
      if (count) count.textContent = visible + (visible === 1 ? ' termo encontrado' : ' termos encontrados');
    }
    if (search) search.addEventListener('input', apply);
    apply();
  }

  function wirePostFilter() {
    var grid = document.getElementById('post-grid');
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.post-card'));
    var chips = Array.prototype.slice.call(document.querySelectorAll('[data-post-filter]'));
    var empty = document.getElementById('post-empty');
    var count = document.getElementById('post-count');
    var active = 'all';

    function apply() {
      var visible = 0;
      cards.forEach(function (card) {
        var show = active === 'all' || card.getAttribute('data-cat') === active;
        card.hidden = !show;
        if (show) visible++;
      });
      if (empty) empty.style.display = visible ? 'none' : 'block';
      if (count) count.textContent = visible + (visible === 1 ? ' artigo' : ' artigos');
    }
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        active = chip.getAttribute('data-post-filter') || 'all';
        chips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
        apply();
      });
    });
    apply();
  }

  function wireChecklists() {
    document.querySelectorAll('[data-checklist]').forEach(function (box, boxIndex) {
      var inputs = Array.prototype.slice.call(box.querySelectorAll('input[type="checkbox"]'));
      var bar = box.querySelector('.doc-check__bar span');
      var label = box.querySelector('.doc-check__progress');
      var reset = box.querySelector('[data-checklist-reset]');
      var key = 'blog-leilao-checklist-' + (box.getAttribute('data-checklist') || boxIndex);

      function readState() {
        var state = [];
        try {
          state = JSON.parse(localStorage.getItem(key) || '[]');
        } catch (e) { state = []; }
        return Array.isArray(state) ? state : [];
      }

      function saveState() {
        try {
          localStorage.setItem(key, JSON.stringify(inputs.map(function (i) { return !!i.checked; })));
        } catch (e) { /* modo privado: segue sem persistir */ }
      }

      var state = readState();
      inputs.forEach(function (input, i) {
        input.checked = !!state[i];
        input.addEventListener('change', update);
      });

      function update() {
        var checked = inputs.filter(function (i) { return i.checked; }).length;
        if (bar) bar.style.width = (inputs.length ? (checked / inputs.length) * 100 : 0) + '%';
        if (label) label.textContent = checked + ' de ' + inputs.length + ' itens';
        saveState();
      }

      if (reset) {
        reset.addEventListener('click', function () {
          inputs.forEach(function (i) { i.checked = false; });
          update();
        });
      }
      update();
    });
  }

  function wireContactForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var name = (document.getElementById('contact-name') || {}).value || '';
      var email = (document.getElementById('contact-email') || {}).value || '';
      var subject = (document.getElementById('contact-subject') || {}).value || 'Dúvida sobre leilões';
      var message = (document.getElementById('contact-message') || {}).value || '';
      var body = 'Nome: ' + name + '\nE-mail: ' + email + '\n\n' + message;
      var msg = document.getElementById('contact-msg');
      if (msg) {
        msg.textContent = 'Abrindo seu aplicativo de e-mail… Se não abrir, escreva para ' + EMAIL + '.';
        msg.className = 'form__msg form__msg--ok';
      }
      window.location.href = 'mailto:' + EMAIL +
        '?subject=' + encodeURIComponent('[Blog] ' + subject) +
        '&body=' + encodeURIComponent(body);
    });
  }

  function wire() {
    var year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
    setActiveNav();
    wireMenu();
    wireReadingBar();
    wireFaqFilter();
    wireGlossary();
    wirePostFilter();
    wireChecklists();
    wireContactForm();
  }

  mount('site-header', headerHTML());
  mount('site-footer', footerHTML());

  var wpp = document.createElement('a');
  wpp.className = 'whatsapp';
  wpp.href = WHATSAPP;
  wpp.target = '_blank';
  wpp.rel = 'noopener';
  wpp.setAttribute('aria-label', 'Falar no WhatsApp');
  wpp.innerHTML = '<img src="' + BASE + 'images/whatsapp-icon.png" width="48" height="48" alt="WhatsApp">';
  document.body.appendChild(wpp);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wire);
  } else {
    wire();
  }
})();
