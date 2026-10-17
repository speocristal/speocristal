-- Imagine de profil (URL public R2).

ALTER TABLE public.membri
  ADD COLUMN IF NOT EXISTS avatar_url text;

COMMENT ON COLUMN public.membri.avatar_url IS 'URL imagine profil (R2 public)';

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
  avatar_url text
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
    m.avatar_url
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

CREATE OR REPLACE FUNCTION public.membri_salveaza_avatar(
  p_avatar_url text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(coalesce(auth.jwt()->>'email', '')));
  v_url text := nullif(trim(coalesce(p_avatar_url, '')), '');
  v_updated integer;
BEGIN
  IF v_email = '' OR auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Profilul nu poate fi actualizat.';
  END IF;

  UPDATE public.membri m
  SET avatar_url = v_url
  WHERE m.status = 'approved'
    AND (m.user_id = auth.uid() OR lower(m.email) = v_email);

  GET DIAGNOSTICS v_updated = ROW_COUNT;

  IF v_updated > 0 THEN
    RETURN;
  END IF;

  IF public.is_admin() THEN
    UPDATE public.membri m
    SET avatar_url = v_url
    WHERE lower(m.email) = v_email;

    GET DIAGNOSTICS v_updated = ROW_COUNT;

    IF v_updated = 0 THEN
      RAISE EXCEPTION 'Profilul nu poate fi actualizat.';
    END IF;

    RETURN;
  END IF;

  RAISE EXCEPTION 'Profilul nu poate fi actualizat.';
END;
$$;

REVOKE ALL ON FUNCTION public.membri_salveaza_avatar(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.membri_salveaza_avatar(text) TO authenticated;
