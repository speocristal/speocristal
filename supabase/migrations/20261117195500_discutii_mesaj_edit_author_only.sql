-- Mesajele pot fi editate exclusiv de autor.
-- Panoul club păstrează dreptul de ștergere pentru moderare.

DROP POLICY IF EXISTS "Author or club panel update discutii_comentarii"
  ON public.discutii_comentarii;

CREATE POLICY "Author updates own discutii_comentarii"
  ON public.discutii_comentarii FOR UPDATE TO authenticated
  USING (
    creat_de = auth.uid()
    AND (public.is_membru_aprobat() OR public.is_club_panel())
  )
  WITH CHECK (
    creat_de = auth.uid()
    AND (public.is_membru_aprobat() OR public.is_club_panel())
  );
