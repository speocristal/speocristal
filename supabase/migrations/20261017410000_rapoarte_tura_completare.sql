-- Completare raport de alt membru (nu întocmitul).

ALTER TABLE public.rapoarte_tura
  ADD COLUMN IF NOT EXISTS completare text,
  ADD COLUMN IF NOT EXISTS completat_de text,
  ADD COLUMN IF NOT EXISTS completat_la timestamptz;

COMMENT ON COLUMN public.rapoarte_tura.completare IS 'Observații adăugate de alt membru decât întocmitul';
COMMENT ON COLUMN public.rapoarte_tura.completat_de IS 'Nume afișat al celui care a completat';

CREATE OR REPLACE FUNCTION public.raport_tura_actor_nume()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(
    nullif(trim(concat_ws(' ', m.prenume, m.nume)), ''),
    nullif(trim(u.email), ''),
    ''
  )
  FROM auth.users u
  LEFT JOIN public.membri m ON m.user_id = u.id
  WHERE u.id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.raport_tura_salveaza_completare(
  p_raport_id integer,
  p_completare text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_intocmit text;
  v_actor text;
  v_body text := trim(p_completare);
BEGIN
  IF NOT (public.is_club_panel() OR public.is_membru_aprobat()) THEN
    RAISE EXCEPTION 'Acces interzis.';
  END IF;

  IF p_raport_id IS NULL OR p_raport_id <= 0 THEN
    RAISE EXCEPTION 'Id raport invalid.';
  END IF;

  IF v_body = '' THEN
    RAISE EXCEPTION 'Completarea nu poate fi goală.';
  END IF;

  IF char_length(v_body) > 4000 THEN
    RAISE EXCEPTION 'Completarea este prea lungă (max. 4000 caractere).';
  END IF;

  SELECT r.intocmit INTO v_intocmit
  FROM public.rapoarte_tura r
  WHERE r.id = p_raport_id AND r.sters_la IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Raportul nu a fost găsit.';
  END IF;

  v_actor := public.raport_tura_actor_nume();
  IF v_actor = '' THEN
    RAISE EXCEPTION 'Nu s-a putut identifica utilizatorul.';
  END IF;

  IF lower(trim(v_actor)) = lower(trim(v_intocmit)) THEN
    RAISE EXCEPTION 'Întocmitul poate edita raportul din Editează, nu prin completare.';
  END IF;

  UPDATE public.rapoarte_tura r
  SET
    completare = v_body,
    completat_de = v_actor,
    completat_la = now(),
    updated_at = now()
  WHERE r.id = p_raport_id AND r.sters_la IS NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.raport_tura_actor_nume() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.raport_tura_salveaza_completare(integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.raport_tura_salveaza_completare(integer, text) TO authenticated;
