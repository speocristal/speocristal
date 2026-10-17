-- Editorii (is_admin) pot citi membrii pentru formulare rapoarte; gestionarea rămâne doar administrator.

CREATE POLICY membri_select_admin
  ON public.membri
  FOR SELECT
  TO authenticated
  USING (public.is_admin());
