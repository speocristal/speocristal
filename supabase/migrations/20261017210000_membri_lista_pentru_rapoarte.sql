-- Listă membri pentru formulare rapoarte (editor + admin), indiferent de RLS pe rânduri.

CREATE OR REPLACE FUNCTION public.membri_lista_pentru_rapoarte()
RETURNS TABLE (
  id uuid,
  email text,
  status text,
  cerut_la timestamptz,
  aprobat_la timestamptz,
  nume text,
  prenume text,
  telefon text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    m.id,
    m.email,
    m.status,
    m.cerut_la,
    m.aprobat_la,
    m.nume,
    m.prenume,
    m.telefon
  FROM public.membri m
  WHERE public.is_admin()
    AND m.status IN ('approved', 'invited')
  ORDER BY
    lower(coalesce(nullif(trim(m.nume), ''), m.email)),
    lower(coalesce(nullif(trim(m.prenume), ''), '')),
    lower(m.email);
$$;

REVOKE ALL ON FUNCTION public.membri_lista_pentru_rapoarte() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.membri_lista_pentru_rapoarte() TO authenticated;
