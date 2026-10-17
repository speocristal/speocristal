-- Salvează profilul userului curent (update sau, pentru admin fără rând, insert).

CREATE OR REPLACE FUNCTION public.membri_salveaza_profil(
  p_prenume text,
  p_nume text,
  p_telefon text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prenume text := nullif(trim(p_prenume), '');
  v_nume text := nullif(trim(p_nume), '');
  v_telefon text := nullif(regexp_replace(trim(coalesce(p_telefon, '')), '\s+', '', 'g'), '');
  v_email text := lower(trim(coalesce(auth.jwt()->>'email', '')));
  v_updated integer;
BEGIN
  IF v_prenume IS NULL OR length(v_prenume) < 2 OR length(v_prenume) > 80 THEN
    RAISE EXCEPTION 'Prenume invalid.';
  END IF;

  IF v_nume IS NULL OR length(v_nume) < 2 OR length(v_nume) > 80 THEN
    RAISE EXCEPTION 'Nume invalid.';
  END IF;

  IF v_telefon IS NULL OR length(v_telefon) < 8 OR length(v_telefon) > 20 THEN
    RAISE EXCEPTION 'Telefon invalid.';
  END IF;

  IF v_email = '' OR auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Profilul nu poate fi actualizat.';
  END IF;

  UPDATE public.membri m
  SET
    prenume = v_prenume,
    nume = v_nume,
    telefon = v_telefon,
    user_id = coalesce(m.user_id, auth.uid())
  WHERE m.status = 'approved'
    AND (m.user_id = auth.uid() OR lower(m.email) = v_email);

  GET DIAGNOSTICS v_updated = ROW_COUNT;

  IF v_updated > 0 THEN
    RETURN;
  END IF;

  IF public.is_admin() THEN
    UPDATE public.membri m
    SET
      prenume = v_prenume,
      nume = v_nume,
      telefon = v_telefon,
      user_id = coalesce(m.user_id, auth.uid()),
      status = 'approved',
      aprobat_la = coalesce(m.aprobat_la, now())
    WHERE lower(m.email) = v_email;

    GET DIAGNOSTICS v_updated = ROW_COUNT;

    IF v_updated = 0 THEN
      INSERT INTO public.membri (
        user_id,
        email,
        status,
        prenume,
        nume,
        telefon,
        cerut_la,
        aprobat_la
      )
      VALUES (
        auth.uid(),
        v_email,
        'approved',
        v_prenume,
        v_nume,
        v_telefon,
        now(),
        now()
      );
    END IF;

    RETURN;
  END IF;

  RAISE EXCEPTION 'Profilul nu poate fi actualizat.';
END;
$$;

REVOKE ALL ON FUNCTION public.membri_salveaza_profil(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.membri_salveaza_profil(text, text, text) TO authenticated;
