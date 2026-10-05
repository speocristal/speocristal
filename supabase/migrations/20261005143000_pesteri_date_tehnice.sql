ALTER TABLE public.pesteri
  ADD COLUMN IF NOT EXISTS dezvoltare_m integer,
  ADD COLUMN IF NOT EXISTS denivelare_total_m integer,
  ADD COLUMN IF NOT EXISTS denivelare_pozitiva_m integer,
  ADD COLUMN IF NOT EXISTS denivelare_negativa_m integer,
  ADD COLUMN IF NOT EXISTS extensie_m integer,
  ADD COLUMN IF NOT EXISTS altitudine_absoluta_m integer,
  ADD COLUMN IF NOT EXISTS altitudine_relativa_m integer;

COMMENT ON COLUMN public.pesteri.dezvoltare_m IS 'Dezvoltare totală (m).';
COMMENT ON COLUMN public.pesteri.denivelare_total_m IS 'Denivelare totală (m).';
COMMENT ON COLUMN public.pesteri.denivelare_pozitiva_m IS 'Componentă pozitivă a denivelării (m).';
COMMENT ON COLUMN public.pesteri.denivelare_negativa_m IS 'Componentă negativă a denivelării (m, valoare pozitivă în DB).';
COMMENT ON COLUMN public.pesteri.extensie_m IS 'Extensie (m).';
COMMENT ON COLUMN public.pesteri.altitudine_absoluta_m IS 'Altitudine absolută față de nivelul mării (m).';
COMMENT ON COLUMN public.pesteri.altitudine_relativa_m IS 'Altitudine relativă (m).';
