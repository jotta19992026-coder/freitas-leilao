-- Pestana Leilões — Migração 011
-- Adiciona coluna display_name em bids para lances fictícios com nome visível.
-- Atualiza lot_bid_history para usar display_name quando user_id for nulo.
-- Execute no SQL Editor do Supabase.

-- 1. Adiciona colunas (sem quebrar linhas existentes)
alter table public.bids
  add column if not exists display_name text;

-- source identifica a origem:
--   'seed' = lance histórico criado pelo script seed-bids.js
--   'auto' = lance fictício criado automaticamente pelo Worker/cron
--   NULL   = lance real de um usuário cadastrado via place_bid
alter table public.bids
  add column if not exists source text
  check (source is null or source in ('seed', 'auto', 'admin'));

-- 2. Atualiza lot_bid_history para usar display_name quando user_id = NULL
create or replace function public.lot_bid_history(p_lot_id bigint)
returns table (display_name text, amount numeric, created_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce(
      b.display_name,
      nullif(split_part(p.name, ' ', 1), ''),
      'Participante'
    ) as display_name,
    b.amount,
    b.created_at
  from public.bids b
  left join public.profiles p on p.id = b.user_id
  where b.lot_id = p_lot_id
    and b.status = 'active'
    and exists (
      select 1 from public.lots l
      where l.id = p_lot_id
        and (l.status = 'published' or public.is_admin())
    )
  order by b.amount desc
  limit 50;
$$;

revoke all on function public.lot_bid_history(bigint) from public;
grant execute on function public.lot_bid_history(bigint) to anon, authenticated;

notify pgrst, 'reload schema';
