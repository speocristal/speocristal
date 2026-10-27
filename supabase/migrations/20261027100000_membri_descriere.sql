-- Adaugă coloana descriere pentru profilul membrilor (bio / despre mine).

ALTER TABLE public.membri
  ADD COLUMN IF NOT EXISTS descriere text;

COMMENT ON COLUMN public.membri.descriere IS 'Descriere personală a membrului (bio / despre mine).';

-- Actualizează membri_profil_curent pentru a include descriere.
DROP FUNCTION IF EXISTS public.membri_profil_curent();

CREATE OR REPLACE FUNCTION public.membri_profil_curent()
RETURNS TABLE (
  id uuid,
  user_id uuid,
  email text,
  status text,
  cerut_la timestamptz,
  aprobat_la timestamptz,
  nume text,
  prenume text,
  telefon text,
  avatar_url text,
  descriere text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    m.id,
    m.user_id,
    m.email,
    m.status,
    m.cerut_la,
    m.aprobat_la,
    m.nume,
    m.prenume,
    m.telefon,
    m.avatar_url,
    m.descriere
  FROM public.membri m
  WHERE auth.uid() IS NOT NULL
    AND (
      m.user_id = auth.uid()
      OR lower(m.email) = (
        SELECT lower(u.email)
        FROM auth.users u
        WHERE u.id = auth.uid()
      )
    )
  ORDER BY m.cerut_la DESC
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.membri_profil_curent() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.membri_profil_curent() TO authenticated;

-- Actualizează membri_director_club pentru a include descriere.
DROP FUNCTION IF EXISTS public.membri_director_club();

CREATE OR REPLACE FUNCTION public.membri_director_club()
RETURNS TABLE (
  id uuid,
  user_id uuid,
  prenume text,
  nume text,
  email text,
  telefon text,
  activ boolean,
  avatar_url text,
  descriere text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    m.id,
    m.user_id,
    m.prenume,
    m.nume,
    m.email,
    m.telefon,
    (m.status = 'approved') AS activ,
    m.avatar_url,
    m.descriere
  FROM public.membri m
  WHERE m.status IN ('approved', 'suspended')
    AND (public.is_membru_aprobat() OR public.is_admin())
  ORDER BY
    (m.status = 'approved') DESC,
    lower(coalesce(nullif(trim(m.nume), ''), m.email)),
    lower(coalesce(nullif(trim(m.prenume), ''), '')),
    lower(m.email);
$$;

REVOKE ALL ON FUNCTION public.membri_director_club() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.membri_director_club() TO authenticated;

-- Funcție separată pentru salvarea descrierii.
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
  SET descriere = v_descriere
  WHERE m.status = 'approved'
    AND (m.user_id = auth.uid() OR lower(m.email) = v_email);

  GET DIAGNOSTICS v_updated = ROW_COUNT;

  IF v_updated > 0 THEN
    RETURN;
  END IF;

  IF public.is_admin() THEN
    UPDATE public.membri m
    SET descriere = v_descriere
    WHERE lower(m.email) = v_email;

    GET DIAGNOSTICS v_updated = ROW_COUNT;

    IF v_updated > 0 THEN
      RETURN;
    END IF;
  END IF;

  RAISE EXCEPTION 'Profilul nu poate fi actualizat.';
END;
$$;

REVOKE ALL ON FUNCTION public.membri_salveaza_descriere(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.membri_salveaza_descriere(text) TO authenticated;
