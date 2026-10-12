ALTER TABLE public.rapoarte_tura
  ADD COLUMN IF NOT EXISTS data_inceput DATE,
  ADD COLUMN IF NOT EXISTS data_sfarsit DATE;

UPDATE public.rapoarte_tura
SET data_inceput = COALESCE(data_inceput, created_at::date)
WHERE data_inceput IS NULL;

ALTER TABLE public.rapoarte_tura
  ALTER COLUMN data_inceput SET NOT NULL;

ALTER TABLE public.rapoarte_tura
  DROP COLUMN IF EXISTS data_perioda;

ALTER TABLE public.rapoarte_tura
  DROP CONSTRAINT IF EXISTS rapoarte_tura_perioada_valida;

ALTER TABLE public.rapoarte_tura
  ADD CONSTRAINT rapoarte_tura_perioada_valida CHECK (
    data_sfarsit IS NULL OR data_sfarsit >= data_inceput
  );

DROP INDEX IF EXISTS rapoarte_tura_nr_created_idx;
CREATE INDEX IF NOT EXISTS rapoarte_tura_data_inceput_idx
  ON public.rapoarte_tura (data_inceput DESC, nr DESC);
