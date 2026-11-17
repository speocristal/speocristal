-- Discuții pe teme — spațiul membrilor (temă + comentarii text).

CREATE TABLE IF NOT EXISTS public.discutii_teme (
  id SERIAL PRIMARY KEY,
  titlu TEXT NOT NULL,
  descriere TEXT NOT NULL DEFAULT '',
  creat_de uuid NOT NULL REFERENCES auth.users (id) ON DELETE RESTRICT,
  ultimul_comentariu_la TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT discutii_teme_titlu_trim CHECK (char_length(trim(titlu)) >= 2)
);

CREATE INDEX IF NOT EXISTS discutii_teme_ultimul_idx
  ON public.discutii_teme (ultimul_comentariu_la DESC, id DESC);

CREATE TABLE IF NOT EXISTS public.discutii_comentarii (
  id SERIAL PRIMARY KEY,
  tema_id INTEGER NOT NULL REFERENCES public.discutii_teme (id) ON DELETE CASCADE,
  continut TEXT NOT NULL,
  creat_de uuid NOT NULL REFERENCES auth.users (id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT discutii_comentarii_continut_trim CHECK (char_length(trim(continut)) >= 1)
);

CREATE INDEX IF NOT EXISTS discutii_comentarii_tema_idx
  ON public.discutii_comentarii (tema_id, created_at ASC, id ASC);

ALTER TABLE public.discutii_teme ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discutii_comentarii ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Approved members read discutii_teme"
  ON public.discutii_teme FOR SELECT TO authenticated
  USING (public.is_membru_aprobat());

CREATE POLICY "Approved members insert discutii_teme"
  ON public.discutii_teme FOR INSERT TO authenticated
  WITH CHECK (public.is_membru_aprobat() AND creat_de = auth.uid());

CREATE POLICY "Author updates own discutii_tema"
  ON public.discutii_teme FOR UPDATE TO authenticated
  USING (public.is_membru_aprobat() AND creat_de = auth.uid())
  WITH CHECK (public.is_membru_aprobat() AND creat_de = auth.uid());

CREATE POLICY "Approved members read discutii_comentarii"
  ON public.discutii_comentarii FOR SELECT TO authenticated
  USING (public.is_membru_aprobat());

CREATE POLICY "Approved members insert discutii_comentarii"
  ON public.discutii_comentarii FOR INSERT TO authenticated
  WITH CHECK (
    public.is_membru_aprobat()
    AND creat_de = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.discutii_teme t
      WHERE t.id = tema_id
    )
  );

CREATE OR REPLACE FUNCTION public.discutii_bump_tema_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.discutii_teme
  SET ultimul_comentariu_la = NEW.created_at
  WHERE id = NEW.tema_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS discutii_comentarii_bump_tema ON public.discutii_comentarii;
CREATE TRIGGER discutii_comentarii_bump_tema
  AFTER INSERT ON public.discutii_comentarii
  FOR EACH ROW
  EXECUTE FUNCTION public.discutii_bump_tema_activity();

-- Realtime: comentarii noi + reordonare listă teme.
ALTER PUBLICATION supabase_realtime ADD TABLE public.discutii_comentarii;
ALTER PUBLICATION supabase_realtime ADD TABLE public.discutii_teme;