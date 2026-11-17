-- Panoul club: aceleași discuții ca la membrii aprobați.

DROP POLICY IF EXISTS "Approved members read discutii_teme" ON public.discutii_teme;
CREATE POLICY "Club read discutii_teme"
  ON public.discutii_teme FOR SELECT TO authenticated
  USING (public.is_membru_aprobat() OR public.is_club_panel());

DROP POLICY IF EXISTS "Approved members insert discutii_tema" ON public.discutii_teme;
CREATE POLICY "Club insert discutii_tema"
  ON public.discutii_teme FOR INSERT TO authenticated
  WITH CHECK (
    (public.is_membru_aprobat() OR public.is_club_panel())
    AND creat_de = auth.uid()
  );

DROP POLICY IF EXISTS "Author updates own discutii_tema" ON public.discutii_teme;
CREATE POLICY "Author updates own discutii_tema"
  ON public.discutii_teme FOR UPDATE TO authenticated
  USING (
    (public.is_membru_aprobat() OR public.is_club_panel())
    AND creat_de = auth.uid()
  )
  WITH CHECK (
    (public.is_membru_aprobat() OR public.is_club_panel())
    AND creat_de = auth.uid()
  );

DROP POLICY IF EXISTS "Approved members read discutii_comentarii" ON public.discutii_comentarii;
CREATE POLICY "Club read discutii_comentarii"
  ON public.discutii_comentarii FOR SELECT TO authenticated
  USING (public.is_membru_aprobat() OR public.is_club_panel());

DROP POLICY IF EXISTS "Approved members insert discutii_comentarii" ON public.discutii_comentarii;
CREATE POLICY "Club insert discutii_comentarii"
  ON public.discutii_comentarii FOR INSERT TO authenticated
  WITH CHECK (
    (public.is_membru_aprobat() OR public.is_club_panel())
    AND creat_de = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.discutii_teme t
      WHERE t.id = tema_id
    )
  );