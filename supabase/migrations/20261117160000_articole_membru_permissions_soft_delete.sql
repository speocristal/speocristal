-- Articole: autor + moderator/administrator (is_admin) pot edita/șterge; soft delete + istoric.

DROP POLICY IF EXISTS "Update active articole_membru" ON public.articole_membru;

CREATE POLICY "Author or moderator update articole_membru"
  ON public.articole_membru FOR UPDATE TO authenticated
  USING (
    (
      sters_la IS NULL
      AND (
        (public.is_membru_aprobat() AND creat_de = auth.uid())
        OR public.is_admin()
      )
    )
    OR (public.is_admin() AND sters_la IS NOT NULL)
  )
  WITH CHECK (
    public.is_admin()
    OR (public.is_membru_aprobat() AND creat_de = auth.uid())
  );

DROP POLICY IF EXISTS "Read deleted articole_membru" ON public.articole_membru;
CREATE POLICY "Read deleted articole_membru"
  ON public.articole_membru FOR SELECT TO authenticated
  USING (public.is_admin() AND sters_la IS NOT NULL);

DROP POLICY IF EXISTS "Admin purge deleted articole_membru" ON public.articole_membru;
CREATE POLICY "Admin purge deleted articole_membru"
  ON public.articole_membru FOR DELETE TO authenticated
  USING (
    public.is_administrator()
    AND sters_la IS NOT NULL
  );