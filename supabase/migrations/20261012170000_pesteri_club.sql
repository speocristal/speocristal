-- Registru intern peșteri (admin club) — separat de catalogul public pesteri
CREATE TABLE IF NOT EXISTS public.pesteri_club (
  id SERIAL PRIMARY KEY,
  nume TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  sters_la TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS pesteri_club_nume_idx ON public.pesteri_club (nume);
CREATE INDEX IF NOT EXISTS pesteri_club_sters_la_idx
  ON public.pesteri_club (sters_la DESC)
  WHERE sters_la IS NOT NULL;

ALTER TABLE public.pesteri_club ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Club admins read active pesteri_club"
  ON public.pesteri_club
  FOR SELECT
  TO authenticated
  USING (public.is_admin() AND sters_la IS NULL);

CREATE POLICY "Administrators read deleted pesteri_club"
  ON public.pesteri_club
  FOR SELECT
  TO authenticated
  USING (public.is_administrator() AND sters_la IS NOT NULL);

CREATE POLICY "Club admins insert pesteri_club"
  ON public.pesteri_club
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Club admins update active pesteri_club"
  ON public.pesteri_club
  FOR UPDATE
  TO authenticated
  USING (public.is_admin() AND sters_la IS NULL)
  WITH CHECK (public.is_admin() AND sters_la IS NULL);

CREATE POLICY "Club admins soft delete pesteri_club"
  ON public.pesteri_club
  FOR UPDATE
  TO authenticated
  USING (public.is_admin() AND sters_la IS NULL)
  WITH CHECK (public.is_admin() AND sters_la IS NOT NULL);

CREATE POLICY "Administrators restore pesteri_club"
  ON public.pesteri_club
  FOR UPDATE
  TO authenticated
  USING (public.is_administrator() AND sters_la IS NOT NULL)
  WITH CHECK (public.is_admin() AND sters_la IS NULL);

CREATE POLICY "Administrators purge pesteri_club"
  ON public.pesteri_club
  FOR DELETE
  TO authenticated
  USING (public.is_administrator() AND sters_la IS NOT NULL);

CREATE OR REPLACE FUNCTION public.update_pesteri_club_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_pesteri_club_updated_at_trigger ON public.pesteri_club;
CREATE TRIGGER update_pesteri_club_updated_at_trigger
  BEFORE UPDATE ON public.pesteri_club
  FOR EACH ROW
  EXECUTE FUNCTION public.update_pesteri_club_updated_at();

COMMENT ON TABLE public.pesteri_club IS 'Registru intern peșteri (nu e catalogul public pesteri)';

-- Revine catalogul public la RLS anterior (fără sters_la)
DROP POLICY IF EXISTS "Public read active pesteri" ON public.pesteri;
DROP POLICY IF EXISTS "Administrators read deleted pesteri" ON public.pesteri;
DROP POLICY IF EXISTS "Club admins update active pesteri" ON public.pesteri;
DROP POLICY IF EXISTS "Club admins soft delete pesteri" ON public.pesteri;
DROP POLICY IF EXISTS "Administrators restore pesteri" ON public.pesteri;
DROP POLICY IF EXISTS "Administrators purge pesteri" ON public.pesteri;

ALTER TABLE public.pesteri DROP COLUMN IF EXISTS sters_la;

DROP POLICY IF EXISTS "Anyone can read pesteri" ON public.pesteri;
CREATE POLICY "Anyone can read pesteri"
  ON public.pesteri
  FOR SELECT
  USING (true);

CREATE POLICY "Admins can update pesteri"
  ON public.pesteri
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete pesteri"
  ON public.pesteri
  FOR DELETE
  TO authenticated
  USING (public.is_admin());
