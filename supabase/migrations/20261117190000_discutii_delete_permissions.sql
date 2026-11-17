-- Autorul sau panoul club poate șterge teme și comentarii.

CREATE POLICY "Author or club panel delete discutii_teme"
  ON public.discutii_teme FOR DELETE TO authenticated
  USING (
    public.is_club_panel()
    OR (public.is_membru_aprobat() AND creat_de = auth.uid())
  );

CREATE POLICY "Author or club panel delete discutii_comentarii"
  ON public.discutii_comentarii FOR DELETE TO authenticated
  USING (
    public.is_club_panel()
    OR (public.is_membru_aprobat() AND creat_de = auth.uid())
  );

-- Include valorile vechi în evenimentele Realtime DELETE.
ALTER TABLE public.discutii_comentarii REPLICA IDENTITY FULL;

CREATE OR REPLACE FUNCTION public.discutii_recalculate_tema_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.discutii_teme t
  SET ultimul_comentariu_la = COALESCE(
    (
      SELECT MAX(c.created_at)
      FROM public.discutii_comentarii c
      WHERE c.tema_id = OLD.tema_id
    ),
    t.created_at
  )
  WHERE t.id = OLD.tema_id;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS discutii_comentarii_recalculate_tema ON public.discutii_comentarii;
CREATE TRIGGER discutii_comentarii_recalculate_tema
  AFTER DELETE ON public.discutii_comentarii
  FOR EACH ROW
  EXECUTE FUNCTION public.discutii_recalculate_tema_activity();
