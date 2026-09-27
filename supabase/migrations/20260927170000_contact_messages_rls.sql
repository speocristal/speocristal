-- Inserare publică (formular); citire doar admini autentificați.

CREATE POLICY contact_messages_insert_public
  ON public.contact_messages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(nume) >= 2
    AND char_length(nume) <= 120
    AND char_length(email) <= 254
    AND char_length(mesaj) >= 10
    AND char_length(mesaj) <= 5000
  );

CREATE POLICY contact_messages_select_admin
  ON public.contact_messages
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.contact_rate_ok(p_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1
    FROM public.contact_messages
    WHERE lower(email) = lower(trim(p_email))
      AND created_at > now() - interval '5 minutes'
  );
$$;

REVOKE ALL ON FUNCTION public.contact_rate_ok(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.contact_rate_ok(text) TO anon, authenticated;
