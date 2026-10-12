-- Roluri în panou: admin (complet) vs editor (rapoarte, fără istoric șterse)
ALTER TABLE public.admins
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'admin';

ALTER TABLE public.admins
  DROP CONSTRAINT IF EXISTS admins_role_check;

ALTER TABLE public.admins
  ADD CONSTRAINT admins_role_check CHECK (role IN ('admin', 'editor'));

COMMENT ON COLUMN public.admins.role IS 'Setat în Table Editor (admins). admin = istoric șterse rapoarte; editor = rapoarte active, fără istoric';

CREATE OR REPLACE FUNCTION public.is_administrator()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admins a
    WHERE a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
      AND a.role = 'admin'
  );
$$;

COMMENT ON FUNCTION public.is_administrator() IS 'Utilizator cu rol admin (nu editor)';

-- Rapoarte șterse: vizibile și gestionabile doar de administratori
DROP POLICY IF EXISTS "Admins can read rapoarte_tura" ON public.rapoarte_tura;
DROP POLICY IF EXISTS "Admins can update rapoarte_tura" ON public.rapoarte_tura;
DROP POLICY IF EXISTS "Admins can delete rapoarte_tura" ON public.rapoarte_tura;

CREATE POLICY "Club admins read active rapoarte_tura"
  ON public.rapoarte_tura
  FOR SELECT
  TO authenticated
  USING (public.is_admin() AND sters_la IS NULL);

CREATE POLICY "Administrators read deleted rapoarte_tura"
  ON public.rapoarte_tura
  FOR SELECT
  TO authenticated
  USING (public.is_administrator() AND sters_la IS NOT NULL);

CREATE POLICY "Club admins update active rapoarte_tura"
  ON public.rapoarte_tura
  FOR UPDATE
  TO authenticated
  USING (public.is_admin() AND sters_la IS NULL)
  WITH CHECK (public.is_admin() AND sters_la IS NULL);

CREATE POLICY "Club admins soft delete rapoarte_tura"
  ON public.rapoarte_tura
  FOR UPDATE
  TO authenticated
  USING (public.is_admin() AND sters_la IS NULL)
  WITH CHECK (public.is_admin() AND sters_la IS NOT NULL);

CREATE POLICY "Administrators restore rapoarte_tura"
  ON public.rapoarte_tura
  FOR UPDATE
  TO authenticated
  USING (public.is_administrator() AND sters_la IS NOT NULL)
  WITH CHECK (public.is_admin() AND sters_la IS NULL);

CREATE POLICY "Administrators purge rapoarte_tura"
  ON public.rapoarte_tura
  FOR DELETE
  TO authenticated
  USING (public.is_administrator() AND sters_la IS NOT NULL);
