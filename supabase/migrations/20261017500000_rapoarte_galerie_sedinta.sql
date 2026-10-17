-- Raport ședință: până la 5 imagini (distinct de galeria tură).

ALTER TABLE public.rapoarte_tura
  ADD COLUMN IF NOT EXISTS galerie_sedinta text[] NOT NULL DEFAULT '{}';

COMMENT ON COLUMN public.rapoarte_tura.galerie_sedinta IS 'Fotografii raport ședință (max 5)';
