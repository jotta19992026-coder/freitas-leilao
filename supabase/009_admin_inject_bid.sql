-- Pestana Leilões — Migração 009
-- Função admin_inject_bid: injeta lances do painel admin no banco (aparecem publicamente).
-- source = 'admin' identifica esses lances. user_id = NULL (sem dados de contato).
-- Execute no SQL Editor do Supabase.

CREATE OR REPLACE FUNCTION public.admin_inject_bid(
  p_lot_id      bigint,
  p_amount      numeric,
  p_bidder_name text DEFAULT 'Participante'
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bid_id bigint;
  v_now    timestamptz := now();
  v_new_count int;
  v_new_price numeric;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Acesso negado: somente administradores.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.lots WHERE id = p_lot_id AND status = 'published') THEN
    RAISE EXCEPTION 'Lote % não encontrado ou não publicado.', p_lot_id;
  END IF;

  INSERT INTO public.bids (lot_id, user_id, amount, display_name, source, status, created_at)
  VALUES (p_lot_id, NULL, p_amount, p_bidder_name, 'admin', 'active', v_now)
  RETURNING id INTO v_bid_id;

  UPDATE public.lots
  SET current_price = p_amount,
      bid_count     = bid_count + 1
  WHERE id = p_lot_id
    AND (current_price IS NULL OR current_price < p_amount);

  SELECT bid_count, current_price INTO v_new_count, v_new_price
  FROM public.lots WHERE id = p_lot_id;

  RETURN json_build_object(
    'id',            v_bid_id,
    'lot_id',        p_lot_id,
    'amount',        p_amount,
    'display_name',  p_bidder_name,
    'source',        'admin',
    'created_at',    v_now,
    'bid_count',     v_new_count,
    'current_price', v_new_price
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_inject_bid(bigint, numeric, text) FROM public;
GRANT EXECUTE ON FUNCTION public.admin_inject_bid(bigint, numeric, text) TO authenticated;

NOTIFY pgrst, 'reload schema';
