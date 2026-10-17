-- Completarea folosește aceeași galerie ca raportul (coloana galerie).

UPDATE public.rapoarte_tura r
SET galerie = (
  SELECT coalesce(array_agg(u ORDER BY min_ord), '{}'::text[])
  FROM (
    SELECT trim(both FROM x) AS u, min(ord) AS min_ord
    FROM unnest(r.galerie || coalesce(r.completare_galerie, '{}'::text[]))
      WITH ORDINALITY AS t(x, ord)
    WHERE trim(both FROM x) <> ''
    GROUP BY trim(both FROM x)
  ) s
)
WHERE coalesce(array_length(r.completare_galerie, 1), 0) > 0;

UPDATE public.rapoarte_tura
SET completare_galerie = '{}'
WHERE coalesce(array_length(completare_galerie, 1), 0) > 0;

CREATE OR REPLACE FUNCTION public.raport_tura_salveaza_completare(
  p_raport_id integer,
  p_completare text,
  p_galerie text[] DEFAULT '{}'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_intocmit text;
  v_actor text;
  v_body text := trim(coalesce(p_completare, ''));
  v_galerie text[];
  v_galerie_len integer;
BEGIN
  IF NOT (public.is_club_panel() OR public.is_membru_aprobat()) THEN
    RAISE EXCEPTION 'Acces interzis.';
  END IF;

  IF p_raport_id IS NULL OR p_raport_id <= 0 THEN
    RAISE EXCEPTION 'Id raport invalid.';
  END IF;

  v_galerie := coalesce(p_galerie, '{}');
  v_galerie_len := coalesce(array_length(v_galerie, 1), 0);

  IF v_galerie_len > 30 THEN
    RAISE EXCEPTION 'Galeria poate avea cel mult 30 imagini.';
  END IF;

  IF v_body = '' AND v_galerie_len = 0 THEN
    RAISE EXCEPTION 'Adaugă text sau cel puțin o imagine.';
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
    completare = NULLIF(v_body, ''),
    galerie = v_galerie,
    completare_galerie = '{}',
    completat_de = v_actor,
    completat_la = now(),
    updated_at = now()
  WHERE r.id = p_raport_id AND r.sters_la IS NULL;
END;
$$;

COMMENT ON COLUMN public.rapoarte_tura.completare_galerie IS 'Deprecated — folosește galerie; păstrat pentru compatibilitate.';
