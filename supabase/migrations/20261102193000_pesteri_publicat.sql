-- Draft / publicat pentru catalogul public de peșteri.

ALTER TABLE public.pesteri
  ADD COLUMN IF NOT EXISTS publicat BOOLEAN NOT NULL DEFAULT false;

COMMENT ON COLUMN public.pesteri.publicat IS 'Dacă false, peștera rămâne în admin dar nu apare pe /pesteri.';

UPDATE public.pesteri SET publicat = false WHERE publicat IS DISTINCT FROM false;

DROP POLICY IF EXISTS "Anyone can read pesteri" ON public.pesteri;
DROP POLICY IF EXISTS "Public read active pesteri" ON public.pesteri;

CREATE POLICY "Anyone can read published pesteri"
  ON public.pesteri
  FOR SELECT
  USING (publicat = true);

CREATE POLICY "Admins can read all pesteri"
  ON public.pesteri
  FOR SELECT
  TO authenticated
  USING (public.is_admin());
