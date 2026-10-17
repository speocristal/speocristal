-- Director club: membri activi (approved) și inactivi (suspendat).

DROP FUNCTION IF EXISTS public.membri_director_club();

CREATE OR REPLACE FUNCTION public.membri_director_club()
RETURNS TABLE (
  prenume text,
  nume text,
  email text,
  telefon text,
  activ boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    m.prenume,
    m.nume,
    m.email,
    m.telefon,
    (m.status = 'approved') AS activ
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
