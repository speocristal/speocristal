-- Editor: setare rol membru/editor/suspendat; doar administratorii pot promova administrator.

CREATE OR REPLACE FUNCTION public.admins_roluri_pentru_lista_membri()
RETURNS TABLE (email text, role text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT lower(a.email), a.role
  FROM public.admins a
  WHERE public.is_admin();
$$;

CREATE OR REPLACE FUNCTION public.membru_set_rol(p_email text, p_rol text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(p_email));
  v_actor uuid := auth.uid();
  v_admin_count integer;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Acces interzis.';
  END IF;

  IF v_email IS NULL OR v_email = '' THEN
    RAISE EXCEPTION 'Email invalid.';
  END IF;

  IF p_rol NOT IN ('membru_club', 'editor', 'administrator', 'suspendat') THEN
    RAISE EXCEPTION 'Rol invalid.';
  END IF;

  IF p_rol = 'administrator' AND NOT public.is_administrator() THEN
    RAISE EXCEPTION 'Doar administratorii pot promova administratori.';
  END IF;

  IF NOT public.is_administrator()
    AND EXISTS (
      SELECT 1 FROM public.admins a
      WHERE lower(a.email) = v_email AND a.role = 'admin'
    )
  THEN
    RAISE EXCEPTION 'Nu poți modifica rolul unui administrator.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.membri m WHERE lower(m.email) = v_email) THEN
    RAISE EXCEPTION 'Membrul nu există în registru.';
  END IF;

  SELECT count(*)::integer INTO v_admin_count
  FROM public.admins a
  WHERE a.role = 'admin';

  IF p_rol <> 'administrator'
    AND EXISTS (
      SELECT 1 FROM public.admins a
      WHERE lower(a.email) = v_email AND a.role = 'admin'
    )
    AND v_admin_count <= 1
  THEN
    RAISE EXCEPTION 'Nu poți retrage ultimul administrator al panoului.';
  END IF;

  IF p_rol = 'membru_club' THEN
    DELETE FROM public.admins a WHERE lower(a.email) = v_email;
    UPDATE public.membri m
    SET
      status = 'approved',
      aprobat_la = coalesce(m.aprobat_la, now()),
      aprobat_de = coalesce(m.aprobat_de, v_actor),
      respins_la = NULL
    WHERE lower(m.email) = v_email;
    RETURN;
  END IF;

  IF p_rol = 'suspendat' THEN
    DELETE FROM public.admins a WHERE lower(a.email) = v_email;
    UPDATE public.membri m
    SET status = 'suspended'
    WHERE lower(m.email) = v_email;
    RETURN;
  END IF;

  IF p_rol = 'editor' THEN
    UPDATE public.membri m
    SET
      status = 'approved',
      aprobat_la = coalesce(m.aprobat_la, now()),
      aprobat_de = coalesce(m.aprobat_de, v_actor),
      respins_la = NULL
    WHERE lower(m.email) = v_email;

    INSERT INTO public.admins (email, role)
    VALUES (v_email, 'editor')
    ON CONFLICT (email) DO UPDATE SET role = 'editor';
    RETURN;
  END IF;

  UPDATE public.membri m
  SET
    status = 'approved',
    aprobat_la = coalesce(m.aprobat_la, now()),
    aprobat_de = coalesce(m.aprobat_de, v_actor),
    respins_la = NULL
  WHERE lower(m.email) = v_email;

  INSERT INTO public.admins (email, role)
  VALUES (v_email, 'admin')
  ON CONFLICT (email) DO UPDATE SET role = 'admin';
END;
$$;
