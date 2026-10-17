-- Conturi membri club: înregistrare publică, aprobare doar administrator (admins.role = admin).

CREATE TABLE public.membri (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users (id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending'
    CONSTRAINT membri_status_check CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
  cerut_la timestamptz NOT NULL DEFAULT now(),
  aprobat_la timestamptz,
  aprobat_de uuid REFERENCES auth.users (id),
  respins_la timestamptz,
  notes text
);

CREATE INDEX membri_status_idx ON public.membri (status);
CREATE INDEX membri_cerut_la_idx ON public.membri (cerut_la DESC);

COMMENT ON TABLE public.membri IS 'Membri club — acces după aprobare administrator; gestionare din /admin/membri';

ALTER TABLE public.membri ENABLE ROW LEVEL SECURITY;

CREATE POLICY membri_select_own
  ON public.membri
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY membri_select_administrator
  ON public.membri
  FOR SELECT
  TO authenticated
  USING (public.is_administrator());

CREATE POLICY membri_update_administrator
  ON public.membri
  FOR UPDATE
  TO authenticated
  USING (public.is_administrator())
  WITH CHECK (public.is_administrator());

CREATE OR REPLACE FUNCTION public.membru_inregistrare_rate_ok(p_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1
    FROM public.membri m
    WHERE lower(m.email) = lower(trim(p_email))
      AND m.cerut_la > now() - interval '15 minutes'
  );
$$;

REVOKE ALL ON FUNCTION public.membru_inregistrare_rate_ok(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.membru_inregistrare_rate_ok(text) TO anon, authenticated;
