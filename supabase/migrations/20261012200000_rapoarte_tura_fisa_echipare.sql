ALTER TABLE public.rapoarte_tura
  ADD COLUMN IF NOT EXISTS fisa_echipare TEXT;

COMMENT ON COLUMN public.rapoarte_tura.fisa_echipare IS
  'URL imagine fișă de echipare (raport de tură)';
