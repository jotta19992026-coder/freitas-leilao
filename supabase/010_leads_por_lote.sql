-- Pestana Leilões — Migração 010
-- admin_lot_leads(): retorna lances de usuários REAIS (user_id IS NOT NULL) por lote,
-- com dados de contato. Lances do simulador local e anônimos de aquecimento não aparecem.
-- Execute no SQL Editor do Supabase.

drop function if exists public.admin_lot_leads();

create or replace function public.admin_lot_leads()
returns table (
  lot_id      bigint,
  lot_n       text,
  lot_title   text,
  lot_status  public.lot_status,
  ends_at     timestamptz,
  user_id     uuid,
  name        text,
  email       text,
  cpf         text,
  phone       text,
  bid_count   bigint,
  max_bid     numeric,
  last_bid_at timestamptz,
  is_leading  boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Apenas administradores.' using errcode = '42501';
  end if;

  return query
  select
    l.id,
    l.n,
    l.title,
    l.status,
    l.ends_at,
    p.id,
    p.name,
    p.email,
    p.cpf,
    p.phone,
    count(b.id)::bigint           as bid_count,
    max(b.amount)                 as max_bid,
    max(b.created_at)             as last_bid_at,
    (max(b.amount) = l.current_price) as is_leading
  from public.bids b
  join public.lots    l on l.id = b.lot_id
  join public.profiles p on p.id = b.user_id
  where b.status   = 'active'
    and b.user_id  is not null          -- exclui lances anônimos/aquecimento
    and p.role     = 'user'             -- exclui o próprio admin
  group by l.id, l.n, l.title, l.status, l.ends_at, l.current_price,
           p.id, p.name, p.email, p.cpf, p.phone
  order by l.id asc, max(b.amount) desc;
end;
$$;

revoke all on function public.admin_lot_leads() from public;
grant execute on function public.admin_lot_leads() to authenticated;

notify pgrst, 'reload schema';
