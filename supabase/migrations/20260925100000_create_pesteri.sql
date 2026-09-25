-- Peșteri documentate pe site
CREATE TABLE IF NOT EXISTS public.pesteri (
  id SERIAL PRIMARY KEY,
  titlu TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  rezumat TEXT,
  locatie TEXT,
  descriere TEXT NOT NULL DEFAULT '',
  imagine_coperta TEXT,
  galerie TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.pesteri ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read pesteri"
  ON public.pesteri
  FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert pesteri"
  ON public.pesteri
  FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update pesteri"
  ON public.pesteri
  FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete pesteri"
  ON public.pesteri
  FOR DELETE
  USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.update_pesteri_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_pesteri_updated_at_trigger
  BEFORE UPDATE ON public.pesteri
  FOR EACH ROW
  EXECUTE FUNCTION public.update_pesteri_updated_at();

COMMENT ON TABLE public.pesteri IS 'Peșteri documentate pe site';
