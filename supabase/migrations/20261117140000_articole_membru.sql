-- Articole membru — variantă simplificată față de rapoarte de tură.

CREATE TABLE IF NOT EXISTS public.articole_membru (
  id SERIAL PRIMARY KEY,
  titlu TEXT NOT NULL,
  intocmit TEXT NOT NULL,
  data_articol DATE NOT NULL,
  continut TEXT NOT NULL DEFAULT '',
  galerie TEXT[] NOT NULL DEFAULT '{}',
  videouri_youtube JSONB NOT NULL DEFAULT '[]'::jsonb,
  creat_de uuid NOT NULL REFERENCES auth.users (id) ON DELETE RESTRICT,
  sters_la TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS articole_membru_data_idx
  ON public.articole_membru (data_articol DESC, id DESC);

CREATE INDEX IF NOT EXISTS articole_membru_sters_la_idx
  ON public.articole_membru (sters_la)
  WHERE sters_la IS NOT NULL;

ALTER TABLE public.articole_membru ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Read active articole_membru"
  ON public.articole_membru FOR SELECT TO authenticated
  USING (
    sters_la IS NULL
    AND (public.is_membru_aprobat() OR public.is_club_panel())
  );

CREATE POLICY "Read deleted articole_membru"
  ON public.articole_membru FOR SELECT TO authenticated
  USING (public.is_admin() AND sters_la IS NOT NULL);

CREATE POLICY "Insert articole_membru"
  ON public.articole_membru FOR INSERT TO authenticated
  WITH CHECK (
    (public.is_club_panel() OR public.is_membru_aprobat())
    AND creat_de = auth.uid()
  );

CREATE POLICY "Update active articole_membru"
  ON public.articole_membru FOR UPDATE TO authenticated
  USING (
    sters_la IS NULL
    AND (
      public.is_club_panel()
      OR (public.is_membru_aprobat() AND creat_de = auth.uid())
    )
  )
  WITH CHECK (
    (public.is_club_panel() AND (sters_la IS NULL OR public.is_admin()))
    OR (public.is_membru_aprobat() AND creat_de = auth.uid() AND sters_la IS NULL)
  );

CREATE TABLE IF NOT EXISTS public.articole_membru_pesteri_club (
  articol_id INTEGER NOT NULL REFERENCES public.articole_membru (id) ON DELETE CASCADE,
  pestera_club_id INTEGER NOT NULL REFERENCES public.pesteri_club (id) ON DELETE CASCADE,
  PRIMARY KEY (articol_id, pestera_club_id)
);

CREATE INDEX IF NOT EXISTS articole_membru_pesteri_pestera_idx
  ON public.articole_membru_pesteri_club (pestera_club_id);

ALTER TABLE public.articole_membru_pesteri_club ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Read articole_membru_pesteri_club"
  ON public.articole_membru_pesteri_club FOR SELECT TO authenticated
  USING (public.is_membru_aprobat() OR public.is_club_panel());

CREATE POLICY "Write articole_membru_pesteri_club"
  ON public.articole_membru_pesteri_club FOR ALL TO authenticated
  USING (public.is_club_panel() OR public.is_membru_aprobat())
  WITH CHECK (public.is_club_panel() OR public.is_membru_aprobat());

CREATE OR REPLACE FUNCTION public.update_articole_membru_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_articole_membru_updated_at_trigger ON public.articole_membru;
CREATE TRIGGER update_articole_membru_updated_at_trigger
  BEFORE UPDATE ON public.articole_membru
  FOR EACH ROW
  EXECUTE FUNCTION public.update_articole_membru_updated_at();

COMMENT ON TABLE public.articole_membru IS 'Articole simplificate ale membrilor (intocmit, dată, text, imagini, referințe, video)';