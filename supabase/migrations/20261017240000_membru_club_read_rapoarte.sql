-- Membri aprobați: citire rapoarte active, registru peșteri legat, director membri.

CREATE OR REPLACE FUNCTION public.is_membru_aprobat()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.membri m
    WHERE m.user_id = auth.uid()
      AND m.status = 'approved'
  );
$$;

REVOKE ALL ON FUNCTION public.is_membru_aprobat() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_membru_aprobat() TO authenticated;

CREATE POLICY "Approved members read active rapoarte_tura"
  ON public.rapoarte_tura
  FOR SELECT
  TO authenticated
  USING (public.is_membru_aprobat() AND sters_la IS NULL);

CREATE POLICY "Approved members read active pesteri_club"
  ON public.pesteri_club
  FOR SELECT
  TO authenticated
  USING (public.is_membru_aprobat() AND sters_la IS NULL);

CREATE POLICY "Approved members read rapoarte_tura_pesteri_club"
  ON public.rapoarte_tura_pesteri_club
  FOR SELECT
  TO authenticated
  USING (public.is_membru_aprobat());

CREATE OR REPLACE FUNCTION public.membri_director_club()
RETURNS TABLE (
  prenume text,
  nume text,
  email text,
  telefon text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT m.prenume, m.nume, m.email, m.telefon
  FROM public.membri m
  WHERE m.status = 'approved'
    AND (public.is_membru_aprobat() OR public.is_admin())
  ORDER BY
    lower(coalesce(nullif(trim(m.nume), ''), m.email)),
    lower(coalesce(nullif(trim(m.prenume), ''), '')),
    lower(m.email);
$$;

REVOKE ALL ON FUNCTION public.membri_director_club() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.membri_director_club() TO authenticated;
