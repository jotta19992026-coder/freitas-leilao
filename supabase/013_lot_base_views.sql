-- Pestana Leilões — Migração 013
-- Adiciona base_views em lots: offset de visualizações fictícias por lote.
-- Atualiza lot_view_count para somar base_views ao total real de page_views.
-- Cada lote recebe um valor único > 1000 via seed-bids.js.
-- Execute no SQL Editor do Supabase.

alter table public.lots
  add column if not exists base_views integer not null default 0;

create or replace function public.lot_view_count(p_lot_id bigint)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  select jsonb_build_object(
    'views', (
      select coalesce(l.base_views, 0) + count(pv.id)
      from public.lots l
      left join public.page_views pv on pv.lot_id = l.id
      where l.id = p_lot_id
      group by l.base_views
    ),
    'online', (
      select count(distinct coalesce(visitor, user_id::text))
      from public.page_views
      where lot_id = p_lot_id
        and created_at > now() - interval '5 minutes'
    )
  ) into result;
  return result;
end;
$$;

revoke all on function public.lot_view_count(bigint) from public;
grant execute on function public.lot_view_count(bigint) to anon, authenticated;

notify pgrst, 'reload schema';
