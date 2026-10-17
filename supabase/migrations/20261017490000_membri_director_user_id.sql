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
    m.prenume,
    m.nume,
    m.email,
    m.telefon,
    (m.status = 'approved') AS activ,
    m.avatar_url
  FROM public.membri m
  WHERE m.status IN ('approved', 'suspended')
    AND (public.is_membru_aprobat() OR public.is_admin())
  ORDER BY
    (m.status = 'approved') DESC,
    lower(coalesce(nullif(trim(m.nume), ''), m.email)),
    lower(coalesce(nullif(trim(m.prenume), ''), '')),
    lower(m.email);
$$;
