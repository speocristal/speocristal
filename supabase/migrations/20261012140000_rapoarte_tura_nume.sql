-- Nume afișat al raportului (listă, titlu pagină)
ALTER TABLE public.rapoarte_tura
  ADD COLUMN IF NOT EXISTS nume TEXT;

UPDATE public.rapoarte_tura
SET nume = COALESCE(
  NULLIF(TRIM(scopul), ''),
  NULLIF(TRIM(locul), ''),
  'Raport nr. ' || nr::TEXT
)
WHERE nume IS NULL OR TRIM(nume) = '';

ALTER TABLE public.rapoarte_tura
  ALTER COLUMN nume SET NOT NULL,
  ALTER COLUMN nume SET DEFAULT '';

COMMENT ON COLUMN public.rapoarte_tura.nume IS 'Denumire scurtă a raportului (admin)';
