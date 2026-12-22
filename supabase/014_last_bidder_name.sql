-- Pestana Leilões — Migração 014
-- Adiciona last_bidder_name em lots: nome do último lance (fictício, admin ou real).
-- Um trigger atualiza automaticamente a cada novo bid inserido.
-- Execute no SQL Editor do Supabase.

-- 1. Coluna
alter table public.lots
  add column if not exists last_bidder_name text;

-- 2. Trigger function
create or replace function public.update_lot_last_bidder()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.lots
  set last_bidder_name = coalesce(
    NEW.display_name,
    (select split_part(name, ' ', 1) from public.profiles where id = NEW.user_id),
    'Participante'
  )
  where id = NEW.lot_id;
  return NEW;
end;
$$;

-- 3. Trigger (cria só se não existir)
drop trigger if exists trg_update_last_bidder on public.bids;
create trigger trg_update_last_bidder
  after insert on public.bids
  for each row execute function public.update_lot_last_bidder();

-- 4. Backfill: preenche com o último lance já existente
update public.lots l
set last_bidder_name = (
  select coalesce(b.display_name, split_part(p.name, ' ', 1), 'Participante')
  from public.bids b
  left join public.profiles p on p.id = b.user_id
  where b.lot_id = l.id and b.status = 'active'
  order by b.created_at desc
  limit 1
)
where l.status = 'published';

notify pgrst, 'reload schema';
