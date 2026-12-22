-- Pestana Leilões — Migração 012
-- admin_clear_admin_bids(): remove todos os lances source='admin' do banco
-- e recalcula current_price / bid_count de cada lote afetado.
-- Usado pelo botão "Zerar lances públicos" no painel admin.
-- Execute no SQL Editor do Supabase.

create or replace function public.admin_clear_admin_bids()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deleted bigint := 0;
begin
  if not public.is_admin() then
    raise exception 'Apenas administradores.' using errcode = '42501';
  end if;

  select count(*) into v_deleted
  from public.bids
  where source = 'admin';

  delete from public.bids where source = 'admin';

  -- Recalcula preço e contagem de cada lote com base nos lances restantes
  update public.lots l
  set
    current_price = (
      select max(b.amount)
      from public.bids b
      where b.lot_id = l.id and b.status = 'active'
    ),
    bid_count = (
      select count(*)
      from public.bids b
      where b.lot_id = l.id and b.status = 'active'
    );

  return json_build_object('deleted', v_deleted);
end;
$$;

revoke all on function public.admin_clear_admin_bids() from public;
grant execute on function public.admin_clear_admin_bids() to authenticated;

notify pgrst, 'reload schema';
