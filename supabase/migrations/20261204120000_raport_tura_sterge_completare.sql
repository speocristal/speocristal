CREATE OR REPLACE FUNCTION public.raport_tura_sterge_completare(p_raport_id integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF NOT (public.is_club_panel() OR public.is_membru_aprobat()) THEN
    RAISE EXCEPTION 'Acces interzis.';
  END IF;

  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Nu s-a putut identifica utilizatorul.';
  END IF;

  IF p_raport_id IS NULL OR p_raport_id <= 0 THEN
    RAISE EXCEPTION 'Id raport invalid.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.rapoarte_tura r
    WHERE r.id = p_raport_id AND r.sters_la IS NULL
  ) THEN
    RAISE EXCEPTION 'Raportul nu a fost găsit.';
  END IF;

  DELETE FROM public.rapoarte_tura_completari c
  WHERE c.raport_id = p_raport_id AND c.user_id = v_uid;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Completarea nu există sau nu ți se aparține.';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.raport_tura_sterge_completare(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.raport_tura_sterge_completare(integer) TO authenticated;