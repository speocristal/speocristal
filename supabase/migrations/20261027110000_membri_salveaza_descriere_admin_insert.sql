-- Aliniază salvarea descrierii cu membri_salveaza_profil: admin fără rând primește insert.

CREATE OR REPLACE FUNCTION public.membri_salveaza_descriere(
  p_descriere text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_descriere text := nullif(trim(coalesce(p_descriere, '')), '');
  v_email text := lower(trim(coalesce(auth.jwt()->>'email', '')));
  v_updated integer;
BEGIN
  IF v_descriere IS NOT NULL AND length(v_descriere) > 500 THEN
    RAISE EXCEPTION 'Descrierea poate avea cel mult 500 caractere.';
  END IF;

  IF v_email = '' OR auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Profilul nu poate fi actualizat.';
  END IF;

  UPDATE public.membri m
  SET
    descriere = v_descriere,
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
      descriere = v_descriere,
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
        descriere,
        cerut_la,
        aprobat_la
      )
      VALUES (
        auth.uid(),
        v_email,
        'approved',
        v_descriere,
        now(),
        now()
      );
    END IF;

    RETURN;
  END IF;

  RAISE EXCEPTION 'Profilul nu poate fi actualizat.';
END;
$$;

REVOKE ALL ON FUNCTION public.membri_salveaza_descriere(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.membri_salveaza_descriere(text) TO authenticated;
