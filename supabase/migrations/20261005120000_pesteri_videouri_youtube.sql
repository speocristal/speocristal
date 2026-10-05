ALTER TABLE public.pesteri
  ADD COLUMN IF NOT EXISTS videouri_youtube text[] NOT NULL DEFAULT '{}';

COMMENT ON COLUMN public.pesteri.videouri_youtube IS
  'ID-uri YouTube (11 caractere) pentru galeria video de pe pagina peșterii.';
