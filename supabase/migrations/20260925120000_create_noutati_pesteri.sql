CREATE TABLE IF NOT EXISTS public.noutati_pesteri (
  noutate_id INTEGER NOT NULL REFERENCES public.noutati(id) ON DELETE CASCADE,
  pestera_id INTEGER NOT NULL REFERENCES public.pesteri(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (noutate_id, pestera_id)
);

CREATE INDEX IF NOT EXISTS noutati_pesteri_pestera_id_idx ON public.noutati_pesteri (pestera_id);

ALTER TABLE public.noutati_pesteri ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read noutati_pesteri"
  ON public.noutati_pesteri
  FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert noutati_pesteri"
  ON public.noutati_pesteri
  FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete noutati_pesteri"
  ON public.noutati_pesteri
  FOR DELETE
  USING (public.is_admin());

COMMENT ON TABLE public.noutati_pesteri IS 'Legături many-to-many între noutăți și peșteri';
