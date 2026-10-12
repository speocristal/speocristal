ALTER TABLE public.rapoarte_tura
  ADD COLUMN IF NOT EXISTS echipament_lasat_in_pestera TEXT;

COMMENT ON COLUMN public.rapoarte_tura.echipament_lasat_in_pestera IS
  'Echipament lăsat în peșteră (raport de tură)';
