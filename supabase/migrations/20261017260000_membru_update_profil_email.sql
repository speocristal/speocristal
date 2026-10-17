-- Actualizare profil: potrivire și după email (dacă user_id lipsește).

CREATE OR REPLACE FUNCTION public.membri_update_profil(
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

  IF v_email = '' THEN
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

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profilul nu poate fi actualizat.';
  END IF;
END;
$$;
