-- Autorul sau panoul club poate edita teme și comentarii.

DROP POLICY IF EXISTS "Author updates own discutii_tema" ON public.discutii_teme;
CREATE POLICY "Author or club panel update discutii_teme"
  ON public.discutii_teme FOR UPDATE TO authenticated
  USING (
    public.is_club_panel()
    OR (public.is_membru_aprobat() AND creat_de = auth.uid())
  )
  WITH CHECK (
    public.is_club_panel()
    OR (public.is_membru_aprobat() AND creat_de = auth.uid())
  );

CREATE POLICY "Author or club panel update discutii_comentarii"
  ON public.discutii_comentarii FOR UPDATE TO authenticated
  USING (
    public.is_club_panel()
    OR (public.is_membru_aprobat() AND creat_de = auth.uid())
  )
  WITH CHECK (
    public.is_club_panel()
    OR (public.is_membru_aprobat() AND creat_de = auth.uid())
  );
