-- Director club (activi + suspendați): vizibil pentru membri aprobați și orice rol din panou (admin, moderator, editor).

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
    AND (public.is_membru_aprobat() OR public.is_club_panel())
  ORDER BY
    (m.status = 'approved') DESC,
    lower(coalesce(nullif(trim(m.nume), ''), m.email)),
    lower(coalesce(nullif(trim(m.prenume), ''), '')),
    lower(m.email);
$$;

COMMENT ON FUNCTION public.membri_director_club() IS
  'Director membri club (activ + suspendat); membri aprobați și conturi panou club.';