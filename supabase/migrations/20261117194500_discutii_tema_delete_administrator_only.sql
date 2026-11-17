-- Doar rolul administrator poate șterge o temă completă.
-- Mesajele individuale păstrează regula autor sau panoul club.

DROP POLICY IF EXISTS "Author or club panel delete discutii_teme" ON public.discutii_teme;

CREATE POLICY "Administrator deletes discutii_teme"
  ON public.discutii_teme FOR DELETE TO authenticated
  USING (public.is_administrator());
