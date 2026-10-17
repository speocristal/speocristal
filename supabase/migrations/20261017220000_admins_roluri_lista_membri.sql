-- Rol panou (admin/editor) pentru lista Membri club — doar administratori.

CREATE OR REPLACE FUNCTION public.admins_roluri_pentru_lista_membri()
RETURNS TABLE (email text, role text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT lower(a.email), a.role
  FROM public.admins a
  WHERE public.is_administrator();
$$;

REVOKE ALL ON FUNCTION public.admins_roluri_pentru_lista_membri() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admins_roluri_pentru_lista_membri() TO authenticated;
