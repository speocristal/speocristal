-- Ani de aviz (tab-uri în admin); cavitățile sunt grupate pe an.
CREATE TABLE IF NOT EXISTS public.avize_ani (
  an INTEGER PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  CONSTRAINT avize_ani_an_range CHECK (an >= 2000 AND an <= 2100)
);

ALTER TABLE public.avize_ani ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Administrators read avize_ani"
  ON public.avize_ani FOR SELECT TO authenticated
  USING (public.is_administrator());

CREATE POLICY "Administrators insert avize_ani"
  ON public.avize_ani FOR INSERT TO authenticated
  WITH CHECK (public.is_administrator());

CREATE POLICY "Administrators delete avize_ani"
  ON public.avize_ani FOR DELETE TO authenticated
  USING (public.is_administrator());

COMMENT ON TABLE public.avize_ani IS 'Ani calendaristici pentru registru avize (CPS)';

INSERT INTO public.avize_ani (an) VALUES (2026)
ON CONFLICT (an) DO NOTHING;

ALTER TABLE public.avize_cavitati
  ADD COLUMN IF NOT EXISTS an INTEGER;

UPDATE public.avize_cavitati SET an = 2026 WHERE an IS NULL;

ALTER TABLE public.avize_cavitati
  ALTER COLUMN an SET NOT NULL;

ALTER TABLE public.avize_cavitati
  DROP CONSTRAINT IF EXISTS avize_cavitati_an_fkey;

ALTER TABLE public.avize_cavitati
  ADD CONSTRAINT avize_cavitati_an_fkey
  FOREIGN KEY (an) REFERENCES public.avize_ani (an) ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS avize_cavitati_an_ordine_idx
  ON public.avize_cavitati (an, ordine, id);