-- Profilul utilizatorului autentificat (pentru pagina Contul meu).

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
  telefon text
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
    m.telefon
  FROM public.membri m
  WHERE auth.uid() IS NOT NULL
    AND (
      m.user_id = auth.uid()
      OR lower(m.email) = lower(trim(coalesce(auth.jwt()->>'email', '')))
    )
  ORDER BY m.cerut_la DESC
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.membri_profil_curent() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.membri_profil_curent() TO authenticated;
