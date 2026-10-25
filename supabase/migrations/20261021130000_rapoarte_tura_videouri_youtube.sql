ALTER TABLE public.rapoarte_tura
  ADD COLUMN IF NOT EXISTS videouri_youtube text[] NOT NULL DEFAULT '{}';

COMMENT ON COLUMN public.rapoarte_tura.videouri_youtube IS
  'ID-uri YouTube pentru galeria video a raportului de tură.';
