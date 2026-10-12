ALTER TABLE public.pesteri
  ADD COLUMN IF NOT EXISTS sters_la TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS pesteri_sters_la_idx
  ON public.pesteri (sters_la DESC)
  WHERE sters_la IS NOT NULL;

COMMENT ON COLUMN public.pesteri.sters_la IS 'Setat la ștergere; NULL = peșteră activă pe site';

DROP POLICY IF EXISTS "Anyone can read pesteri" ON public.pesteri;
DROP POLICY IF EXISTS "Admins can update pesteri" ON public.pesteri;
DROP POLICY IF EXISTS "Admins can delete pesteri" ON public.pesteri;

CREATE POLICY "Public read active pesteri"
  ON public.pesteri
  FOR SELECT
  USING (sters_la IS NULL);

CREATE POLICY "Administrators read deleted pesteri"
  ON public.pesteri
  FOR SELECT
  TO authenticated
  USING (public.is_administrator() AND sters_la IS NOT NULL);

CREATE POLICY "Club admins update active pesteri"
  ON public.pesteri
  FOR UPDATE
  TO authenticated
  USING (public.is_admin() AND sters_la IS NULL)
  WITH CHECK (public.is_admin() AND sters_la IS NULL);

CREATE POLICY "Club admins soft delete pesteri"
  ON public.pesteri
  FOR UPDATE
  TO authenticated
  USING (public.is_admin() AND sters_la IS NULL)
  WITH CHECK (public.is_admin() AND sters_la IS NOT NULL);

CREATE POLICY "Administrators restore pesteri"
  ON public.pesteri
  FOR UPDATE
  TO authenticated
  USING (public.is_administrator() AND sters_la IS NOT NULL)
  WITH CHECK (public.is_admin() AND sters_la IS NULL);

CREATE POLICY "Administrators purge pesteri"
  ON public.pesteri
  FOR DELETE
  TO authenticated
  USING (public.is_administrator() AND sters_la IS NOT NULL);
