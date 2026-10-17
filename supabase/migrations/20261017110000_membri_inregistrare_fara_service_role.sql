-- Înregistrare membri fără SUPABASE_SERVICE_ROLE_KEY în app: validare RPC + trigger pe auth.users.

CREATE OR REPLACE FUNCTION public.membru_inregistrare_permisa(p_email text)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(p_email));
BEGIN
  IF v_email IS NULL OR v_email = '' OR length(v_email) > 254 THEN
    RETURN 'email_invalid';
  END IF;

  IF EXISTS (SELECT 1 FROM public.admins a WHERE lower(a.email) = v_email) THEN
    RETURN 'admin_reserved';
  END IF;

  IF EXISTS (SELECT 1 FROM public.membri m WHERE lower(m.email) = v_email) THEN
    IF EXISTS (
      SELECT 1
      FROM public.membri m
      WHERE lower(m.email) = v_email
        AND m.status = 'pending'
    ) THEN
      RETURN 'pending_exists';
    END IF;
    RETURN 'member_exists';
  END IF;

  IF NOT public.membru_inregistrare_rate_ok(v_email) THEN
    RETURN 'rate_limited';
  END IF;

  RETURN NULL;
END;
$$;

COMMENT ON FUNCTION public.membru_inregistrare_permisa(text) IS
  'NULL = poate înregistra; altfel cod eroare (admin_reserved, pending_exists, …)';

REVOKE ALL ON FUNCTION public.membru_inregistrare_permisa(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.membru_inregistrare_permisa(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.handle_auth_user_membru()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email IS NULL THEN
    RETURN NEW;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.admins a WHERE lower(a.email) = lower(NEW.email)
  ) THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.membri (user_id, email, status)
  VALUES (NEW.id, lower(NEW.email), 'pending')
  ON CONFLICT (email) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_membru ON auth.users;

CREATE TRIGGER on_auth_user_created_membru
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_auth_user_membru();
