ALTER TABLE public.pesteri_club
  ADD COLUMN IF NOT EXISTS fisa_echipare TEXT,
  ADD COLUMN IF NOT EXISTS latitudine DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitudine DOUBLE PRECISION;

COMMENT ON COLUMN public.pesteri_club.fisa_echipare IS 'URL fișă de echipare (imagine sau PDF) pe R2.';
COMMENT ON COLUMN public.pesteri_club.latitudine IS 'Latitudine WGS84 (grade zecimale).';
COMMENT ON COLUMN public.pesteri_club.longitudine IS 'Longitudine WGS84 (grade zecimale).';
