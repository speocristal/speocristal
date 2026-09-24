ALTER TABLE public.noutati
  ADD COLUMN IF NOT EXISTS videouri_youtube text[] NOT NULL DEFAULT '{}';

COMMENT ON COLUMN public.noutati.videouri_youtube IS
  'ID-uri YouTube (11 caractere) pentru galeria video de la finalul articolului';
