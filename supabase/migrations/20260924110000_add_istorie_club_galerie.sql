ALTER TABLE public.istorie_club
  ADD COLUMN IF NOT EXISTS galerie text[] NOT NULL DEFAULT '{}';

COMMENT ON COLUMN public.istorie_club.galerie IS
  'URL-uri imagini din Storage pentru galeria perioadei';
