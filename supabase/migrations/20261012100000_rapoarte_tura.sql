-- Rapoarte de tură (documentare internă în admin)
CREATE TABLE IF NOT EXISTS public.rapoarte_tura (
  id SERIAL PRIMARY KEY,
  titlu TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  data_tura DATE NOT NULL,
  locatie TEXT,
  rezumat TEXT,
  continut TEXT NOT NULL DEFAULT '',
  imagine_coperta TEXT,
  galerie TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS rapoarte_tura_data_tura_idx
  ON public.rapoarte_tura (data_tura DESC, created_at DESC);

ALTER TABLE public.rapoarte_tura ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read rapoarte_tura"
  ON public.rapoarte_tura
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can insert rapoarte_tura"
  ON public.rapoarte_tura
  FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update rapoarte_tura"
  ON public.rapoarte_tura
  FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete rapoarte_tura"
  ON public.rapoarte_tura
  FOR DELETE
  USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.update_rapoarte_tura_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_rapoarte_tura_updated_at_trigger ON public.rapoarte_tura;
CREATE TRIGGER update_rapoarte_tura_updated_at_trigger
  BEFORE UPDATE ON public.rapoarte_tura
  FOR EACH ROW
  EXECUTE FUNCTION public.update_rapoarte_tura_updated_at();

COMMENT ON TABLE public.rapoarte_tura IS 'Rapoarte de tură — administrare club';
