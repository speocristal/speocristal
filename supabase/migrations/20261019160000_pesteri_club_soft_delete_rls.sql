-- Soft delete: policy „update active” (is_club_panel) respingea rândul nou când sters_la era setat.
-- Moderator + admin: citire rânduri șterse (RETURNING la ștergere, aliniat cu is_admin()).

DROP POLICY IF EXISTS "Club admins update active pesteri_club" ON public.pesteri_club;
CREATE POLICY "Club admins update active pesteri_club"
  ON public.pesteri_club FOR UPDATE TO authenticated
  USING (public.is_club_panel() AND sters_la IS NULL)
  WITH CHECK (
    public.is_club_panel()
    AND (
      sters_la IS NULL
      OR public.is_admin()
    )
  );

DROP POLICY IF EXISTS "Club admins read deleted pesteri_club" ON public.pesteri_club;
CREATE POLICY "Club admins read deleted pesteri_club"
  ON public.pesteri_club FOR SELECT TO authenticated
  USING (public.is_admin() AND sters_la IS NOT NULL);

DROP POLICY IF EXISTS "Club admins update active rapoarte_tura" ON public.rapoarte_tura;
CREATE POLICY "Club admins update active rapoarte_tura"
  ON public.rapoarte_tura FOR UPDATE TO authenticated
  USING (public.is_club_panel() AND sters_la IS NULL)
  WITH CHECK (
    public.is_club_panel()
    AND (
      sters_la IS NULL
      OR public.is_admin()
    )
  );

DROP POLICY IF EXISTS "Club admins read deleted rapoarte_tura" ON public.rapoarte_tura;
CREATE POLICY "Club admins read deleted rapoarte_tura"
  ON public.rapoarte_tura FOR SELECT TO authenticated
  USING (public.is_admin() AND sters_la IS NOT NULL);
