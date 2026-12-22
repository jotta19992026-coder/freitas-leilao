// Freitas Leilões — Cloudflare Pages Worker
// Serve os arquivos estáticos + cron que injeta lances fictícios automáticos.
// Todos os visitantes veem os lances via Supabase Realtime (UPDATE em lots).
//
// Variáveis de ambiente (Cloudflare → Settings → Environment Variables):
//   SUPABASE_URL             = https://xxxx.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY = sb_secret_...

const NAMES = [
  'Ana S.','Bruno L.','Carla R.','Diego A.','Elisa P.',
  'Fábio N.','Gisele M.','Heitor B.','Ivone C.','João F.',
  'Karina G.','Lucas M.','Marina P.','Nelson R.','Olívia S.',
  'Paulo V.','Renata L.','Sérgio T.','Tainá F.','Vitor A.',
  'Amanda C.','Rafael B.','Patrícia O.','Marcos V.','Juliana R.',
  'Beatriz F.','Thiago N.','Camila A.','Eduardo S.','Larissa M.',
  'Rodrigo T.','Fernanda B.','Alexandre C.','Priscila G.','Leandro V.',
  'Mônica R.','Gustavo P.','Aline F.','Roberto A.','Vanessa L.',
  'Cláudio M.','Simone C.','André B.','Cristina N.','Flávio O.',
  'Débora S.','Marcelo R.','Luciana T.','Adriano F.','Mariana G.',
  'Willian C.','Isabela M.','Felipe A.','Natália B.','Henrique S.',
  'Jéssica P.','Leonardo V.','Daniela C.','Vinícius R.','Bruna L.'
];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function stepFor(price) { return Math.max(100, Math.round(price * 0.01 / 100) * 100); }
function varyStep(step) {
  const r = Math.random();
  if (r < 0.40) return step;
  if (r < 0.65) return step * 2;
  if (r < 0.80) return step * 3;
  if (r < 0.90) return step * 4;
  return step * 5;
}

async function supa(env, method, path, body) {
  const res = await fetch(env.SUPABASE_URL + path, {
    method,
    headers: {
      apikey:          env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization:   'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY,
      'Content-Type':  'application/json',
      Prefer:          method === 'POST' ? 'return=minimal' : ''
    },
    body: body != null ? JSON.stringify(body) : undefined
  });
  if (method === 'GET') return res.json();
}

async function runAutoBids(env) {
  // Só injeta entre 7h e 23h (horário de Brasília = UTC-3)
  const brazilHour = (new Date().getUTCHours() - 3 + 24) % 24;
  if (brazilHour < 7 || brazilHour >= 23) return { skipped: 'fora do horário' };

  // Busca lotes publicados
  const lots = await supa(env, 'GET',
    '/rest/v1/lots?status=eq.published' +
    '&select=id,n,price,current_price,increment,bid_count,ends_at' +
    '&order=id.asc&limit=200'
  );
  if (!Array.isArray(lots) || !lots.length) return { skipped: 'sem lotes' };

  // Filtra apenas lotes ainda abertos (ends_at no futuro ou null)
  const now = Date.now();
  const open = lots.filter(function (l) {
    return !l.ends_at || Date.parse(l.ends_at) > now;
  });
  if (!open.length) return { skipped: 'nenhum lote aberto' };

  // Injeta 1 ou 2 lances por execução (aleatório para parecer orgânico)
  const count = Math.random() < 0.35 ? 2 : 1;
  var injected = 0;

  for (var i = 0; i < count; i++) {
    const lot      = open[Math.floor(Math.random() * open.length)];
    const base     = Number(lot.price)     || 1000;
    const cur      = lot.current_price != null ? Number(lot.current_price) : base;
    const inc      = Number(lot.increment) || stepFor(base);
    const amount   = Math.round((cur + varyStep(inc)) / inc) * inc;
    const name     = pick(NAMES);

    // Insere o lance na tabela bids
    await supa(env, 'POST', '/rest/v1/bids', {
      lot_id:       lot.id,
      amount:       amount,
      display_name: name,
      source:       'auto',
      status:       'active'
    });

    // Atualiza current_price e bid_count do lote
    // → dispara Supabase Realtime UPDATE → todos os navegadores abertos recebem a atualização
    await supa(env, 'PATCH', '/rest/v1/lots?id=eq.' + lot.id, {
      current_price: amount,
      bid_count:     (Number(lot.bid_count) || 0) + 1
    });

    injected++;
  }

  return { injected, timestamp: new Date().toISOString() };
}

function withCharset(response) {
  const ct = response.headers.get('content-type') || '';
  if (ct.includes('text/html') && !ct.includes('charset')) {
    const headers = new Headers(response.headers);
    headers.set('content-type', 'text/html; charset=utf-8');
    return new Response(response.body, { status: response.status, headers });
  }
  return response;
}

export default {
  // Requisições HTTP: serve os arquivos estáticos do Pages
  // /br/* → reescreve para /* internamente (todos os arquivos ficam na raiz)
  // /      → redireciona para /br/
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // Raiz → /br/
    if (path === '/' || path === '') {
      return Response.redirect(new URL('/br/', request.url).href, 301);
    }

    // /br sem barra → /br/
    if (path === '/br') {
      return Response.redirect(new URL('/br/', request.url).href, 301);
    }

    // /br/* → serve /* (strip do prefixo /br)
    if (path.startsWith('/br/')) {
      const stripped = path.slice(3); // /br/lotes.html → /lotes.html
      const asset = new Request(new URL(stripped + url.search, request.url).href, request);
      const response = await env.ASSETS.fetch(asset);
      return withCharset(response);
    }

    // Assets (css, js, images, fontes) — serve diretamente sem /br/
    const isAsset = /^\/(css|js|images|fonts|favicon)\//i.test(path) ||
                    /\.(css|js|png|jpg|jpeg|webp|avif|svg|ico|woff2?|ttf|eot|map)$/i.test(path);
    if (isAsset) {
      return withCharset(await env.ASSETS.fetch(request));
    }

    // Qualquer outra rota sem /br/ (ex: /lotes.html, /leiloes) → redireciona
    return Response.redirect(new URL('/br' + path + url.search, request.url).href, 301);
  },

  // Cron: dispara automaticamente conforme wrangler.toml [triggers]
  async scheduled(event, env) {
    try {
      const r = await runAutoBids(env);
      console.log('[auto-bids]', JSON.stringify(r));
    } catch (err) {
      console.error('[auto-bids] erro:', err.message);
    }
  }
};
