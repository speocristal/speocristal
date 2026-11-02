-- Draft / publicat pentru noutăți (ca la evenimente).

ALTER TABLE public.noutati
  ADD COLUMN IF NOT EXISTS publicat BOOLEAN NOT NULL DEFAULT true;

COMMENT ON COLUMN public.noutati.publicat IS 'Dacă false, noutatea rămâne doar în admin (draft).';

DROP POLICY IF EXISTS "Anyone can read noutati" ON public.noutati;

CREATE POLICY "Anyone can read published noutati"
  ON public.noutati
  FOR SELECT
  USING (publicat = true);

CREATE POLICY "Admins can read all noutati"
  ON public.noutati
  FOR SELECT
  TO authenticated
  USING (public.is_admin());
