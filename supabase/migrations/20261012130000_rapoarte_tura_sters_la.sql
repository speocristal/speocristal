ALTER TABLE public.rapoarte_tura
  ADD COLUMN IF NOT EXISTS sters_la TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS rapoarte_tura_sters_la_idx
  ON public.rapoarte_tura (sters_la DESC)
  WHERE sters_la IS NOT NULL;

COMMENT ON COLUMN public.rapoarte_tura.sters_la IS 'Setat la ștergere; NULL = raport activ în listă';
