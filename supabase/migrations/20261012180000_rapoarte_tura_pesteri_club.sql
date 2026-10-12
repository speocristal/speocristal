-- Legături rapoarte de tură ↔ registru peșteri (pesteri_club)
CREATE TABLE IF NOT EXISTS public.rapoarte_tura_pesteri_club (
  raport_id INTEGER NOT NULL REFERENCES public.rapoarte_tura (id) ON DELETE CASCADE,
  pestera_club_id INTEGER NOT NULL REFERENCES public.pesteri_club (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (raport_id, pestera_club_id)
);

CREATE INDEX IF NOT EXISTS rapoarte_tura_pesteri_club_pestera_idx
  ON public.rapoarte_tura_pesteri_club (pestera_club_id);

ALTER TABLE public.rapoarte_tura_pesteri_club ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Club admins read rapoarte_tura_pesteri_club"
  ON public.rapoarte_tura_pesteri_club
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Club admins insert rapoarte_tura_pesteri_club"
  ON public.rapoarte_tura_pesteri_club
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Club admins delete rapoarte_tura_pesteri_club"
  ON public.rapoarte_tura_pesteri_club
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

COMMENT ON TABLE public.rapoarte_tura_pesteri_club IS 'Peșteri din registru asociate unui raport de tură';
