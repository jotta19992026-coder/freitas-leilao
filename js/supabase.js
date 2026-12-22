// Freitas Leilões — cliente Supabase compartilhado (carregado depois do supabase-js do CDN).
// Só a chave PUBLISHABLE pode ficar aqui: ela é pública por definição e o acesso é limitado
// pelas políticas RLS do supabase/schema.sql. Nunca coloque a secret key/service_role no navegador.

(function () {
  'use strict';

  if (!window.supabase || !window.supabase.createClient) {
    console.error('supabase-js não carregou; o site vai usar o catálogo local.');
    window.NLSupa = null;
    return;
  }

  // ⚠️ SUBSTITUA pelos valores do seu projeto Supabase (Settings > API):
  var SUPABASE_URL = 'https://qvnepsfzgydsdxhizzfn.supabase.co';
  var SUPABASE_ANON = 'sb_publishable_Yeskeq1gRXeN1BN24o9W_w_Ytp_g2Cu';

  if (SUPABASE_URL.indexOf('COLE_AQUI') !== -1) {
    console.warn('Supabase não configurado — usando catálogo local.');
    window.NLSupa = null;
    return;
  }

  window.NL_SUPABASE = {
    url: SUPABASE_URL,
    key: SUPABASE_ANON,
    storageKey: 'sb-' + SUPABASE_URL.split('//')[1].split('.')[0] + '-auth-token'
  };

  window.NLSupa = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      storageKey: window.NL_SUPABASE.storageKey
    }
  });
})();