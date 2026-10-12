-- Câmpuri raport de tură (formular club)
ALTER TABLE public.rapoarte_tura
  ADD COLUMN IF NOT EXISTS nr INTEGER,
  ADD COLUMN IF NOT EXISTS intocmit TEXT,
  ADD COLUMN IF NOT EXISTS data_perioda TEXT,
  ADD COLUMN IF NOT EXISTS locul TEXT,
  ADD COLUMN IF NOT EXISTS participanti TEXT,
  ADD COLUMN IF NOT EXISTS scopul TEXT,
  ADD COLUMN IF NOT EXISTS loc_cazare TEXT,
  ADD COLUMN IF NOT EXISTS activitati_derulate TEXT,
  ADD COLUMN IF NOT EXISTS activitati_viitoare TEXT,
  ADD COLUMN IF NOT EXISTS echipament_utilizat TEXT,
  ADD COLUMN IF NOT EXISTS echipament_viitor TEXT;

UPDATE public.rapoarte_tura
SET
  nr = COALESCE(nr, id),
  intocmit = COALESCE(intocmit, ''),
  data_perioda = COALESCE(data_perioda, data_tura::TEXT, ''),
  locul = COALESCE(locul, locatie, ''),
  participanti = COALESCE(participanti, ''),
  scopul = COALESCE(scopul, rezumat, ''),
  activitati_derulate = COALESCE(activitati_derulate, continut, ''),
  slug = COALESCE(NULLIF(slug, ''), 'raport-tura-' || id::TEXT)
WHERE nr IS NULL OR intocmit IS NULL;

ALTER TABLE public.rapoarte_tura
  ALTER COLUMN nr SET NOT NULL,
  ALTER COLUMN intocmit SET NOT NULL,
  ALTER COLUMN intocmit SET DEFAULT '',
  ALTER COLUMN data_perioda SET NOT NULL,
  ALTER COLUMN locul SET NOT NULL,
  ALTER COLUMN locul SET DEFAULT '',
  ALTER COLUMN participanti SET NOT NULL,
  ALTER COLUMN participanti SET DEFAULT '',
  ALTER COLUMN scopul SET NOT NULL,
  ALTER COLUMN scopul SET DEFAULT '',
  ALTER COLUMN activitati_derulate SET NOT NULL,
  ALTER COLUMN activitati_derulate SET DEFAULT '';

ALTER TABLE public.rapoarte_tura
  DROP COLUMN IF EXISTS titlu,
  DROP COLUMN IF EXISTS data_tura,
  DROP COLUMN IF EXISTS locatie,
  DROP COLUMN IF EXISTS rezumat,
  DROP COLUMN IF EXISTS continut;

CREATE UNIQUE INDEX IF NOT EXISTS rapoarte_tura_nr_idx ON public.rapoarte_tura (nr);

DROP INDEX IF EXISTS rapoarte_tura_data_tura_idx;
CREATE INDEX IF NOT EXISTS rapoarte_tura_nr_created_idx
  ON public.rapoarte_tura (nr DESC, created_at DESC);
