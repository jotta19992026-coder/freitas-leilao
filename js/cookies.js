// Freitas Leilões — banner de aceite de cookies.
// Exibe apenas uma vez; guarda a escolha em localStorage por 365 dias.
(function () {
  'use strict';
  var KEY = 'nl_cookie_ok';
  // Compatibilidade com o banner anterior que usava nl_cookies_ok
  try { if (localStorage.getItem(KEY) || localStorage.getItem('nl_cookies_ok')) return; } catch (e) { return; }

  var html =
    '<div id="cookie-bar" role="dialog" aria-live="polite" aria-label="Aviso de cookies">' +
      '<div class="cookie-bar__inner">' +
        '<p class="cookie-bar__text">Usamos cookies essenciais para o funcionamento do site e cookies analíticos (anonimizados) para melhorar a experiência de navegação. Ao continuar, você concorda com nossa <a href="sobre.html#privacidade" class="cookie-bar__link">Política de Privacidade</a>.</p>' +
        '<div class="cookie-bar__actions">' +
          '<button class="btn btn--primary btn--sm" id="cookie-accept">Aceitar cookies</button>' +
          '<button class="btn btn--ghost btn--sm" id="cookie-reject">Somente essenciais</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var css =
    '#cookie-bar{position:fixed;bottom:0;left:0;right:0;z-index:9999;background:var(--teal-900,#0a3e35);color:#fff;' +
    'padding:.9rem 0;box-shadow:0 -4px 24px rgba(0,0,0,.18);transform:translateY(100%);' +
    'transition:transform .35s cubic-bezier(.4,0,.2,1);will-change:transform}' +
    '#cookie-bar.is-visible{transform:translateY(0)}' +
    '.cookie-bar__inner{max-width:1200px;margin:0 auto;padding:0 1.5rem;display:flex;align-items:center;gap:1.2rem;flex-wrap:wrap}' +
    '.cookie-bar__text{margin:0;font-size:.87rem;line-height:1.5;flex:1 1 300px}' +
    '.cookie-bar__link{color:var(--lime,#c4e24e);text-underline-offset:3px}' +
    '.cookie-bar__actions{display:flex;gap:.6rem;flex-shrink:0}' +
    '@media(max-width:600px){' +
      '#cookie-bar{left:.75rem;right:.75rem;bottom:.75rem;border-radius:16px;padding:.8rem 0}' +
      '.cookie-bar__inner{flex-direction:column;align-items:stretch;gap:.7rem;padding:0 1rem}' +
      '.cookie-bar__text{flex:none;font-size:.8rem;line-height:1.45}' +
      '.cookie-bar__actions{flex-direction:row;gap:.5rem}' +
      '.cookie-bar__actions .btn{flex:1;justify-content:center;text-align:center;min-height:40px;padding:.5rem .4rem;font-size:.8rem}' +
    '}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var div = document.createElement('div');
  div.innerHTML = html;
  document.body.appendChild(div.firstElementChild);

  var bar = document.getElementById('cookie-bar');
  setTimeout(function () { bar && bar.classList.add('is-visible'); }, 300);

  function accept() {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    bar && (bar.style.transform = 'translateY(100%)');
    setTimeout(function () { bar && bar.remove(); }, 400);
  }

  var btnAccept = document.getElementById('cookie-accept');
  var btnReject = document.getElementById('cookie-reject');
  if (btnAccept) btnAccept.addEventListener('click', accept);
  if (btnReject) btnReject.addEventListener('click', accept);
})();
