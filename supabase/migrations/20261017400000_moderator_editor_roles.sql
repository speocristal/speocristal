-- Roluri panou: admin, moderator (fost editor), editor (rapoarte + registru, fără ștergere / site).

ALTER TABLE public.admins DROP CONSTRAINT IF EXISTS admins_role_check;

UPDATE public.admins SET role = 'moderator' WHERE role = 'editor';
ALTER TABLE public.admins
  ADD CONSTRAINT admins_role_check CHECK (role IN ('admin', 'moderator', 'editor'));

COMMENT ON COLUMN public.admins.role IS
  'admin = administrator; moderator = conținut site + club complet; editor = rapoarte/registru (fără ștergere), membri doar citire';

-- Orice cont din admins (admin, moderator, editor)
CREATE OR REPLACE FUNCTION public.is_club_panel()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admins a
    WHERE a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Moderator + administrator: conținut site, ștergeri club, gestionare membri
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admins a
    WHERE a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
      AND a.role IN ('admin', 'moderator')
  );
$$;

COMMENT ON FUNCTION public.is_club_panel() IS 'Orice rol panou: admin, moderator, editor';
COMMENT ON FUNCTION public.is_admin() IS 'Moderator sau administrator (nu editorul de club)';

-- Rapoarte active: citire/scriere pentru toți din panou club
DROP POLICY IF EXISTS "Club admins read active rapoarte_tura" ON public.rapoarte_tura;
CREATE POLICY "Club admins read active rapoarte_tura"
  ON public.rapoarte_tura FOR SELECT TO authenticated
  USING (public.is_club_panel() AND sters_la IS NULL);

DROP POLICY IF EXISTS "Club admins update active rapoarte_tura" ON public.rapoarte_tura;
CREATE POLICY "Club admins update active rapoarte_tura"
  ON public.rapoarte_tura FOR UPDATE TO authenticated
  USING (public.is_club_panel() AND sters_la IS NULL)
  WITH CHECK (public.is_club_panel() AND sters_la IS NULL);

DROP POLICY IF EXISTS "Admins can read rapoarte_tura" ON public.rapoarte_tura;
DROP POLICY IF EXISTS "Admins can insert rapoarte_tura" ON public.rapoarte_tura;
DROP POLICY IF EXISTS "Admins can update rapoarte_tura" ON public.rapoarte_tura;
DROP POLICY IF EXISTS "Admins can delete rapoarte_tura" ON public.rapoarte_tura;

CREATE POLICY "Club panel insert rapoarte_tura"
  ON public.rapoarte_tura FOR INSERT TO authenticated
  WITH CHECK (public.is_club_panel());

-- Peșteri club active
DROP POLICY IF EXISTS "Club admins read active pesteri_club" ON public.pesteri_club;
CREATE POLICY "Club admins read active pesteri_club"
  ON public.pesteri_club FOR SELECT TO authenticated
  USING (public.is_club_panel() AND sters_la IS NULL);

DROP POLICY IF EXISTS "Club admins insert pesteri_club" ON public.pesteri_club;
CREATE POLICY "Club admins insert pesteri_club"
  ON public.pesteri_club FOR INSERT TO authenticated
  WITH CHECK (public.is_club_panel());

DROP POLICY IF EXISTS "Club admins update active pesteri_club" ON public.pesteri_club;
CREATE POLICY "Club admins update active pesteri_club"
  ON public.pesteri_club FOR UPDATE TO authenticated
  USING (public.is_club_panel() AND sters_la IS NULL)
  WITH CHECK (public.is_club_panel() AND sters_la IS NULL);

-- Soft delete rămâne is_admin() = moderator + admin

DROP POLICY IF EXISTS membri_select_admin ON public.membri;
CREATE POLICY membri_select_admin
  ON public.membri FOR SELECT TO authenticated
  USING (public.is_club_panel());

CREATE OR REPLACE FUNCTION public.admins_roluri_pentru_lista_membri()
RETURNS TABLE (email text, role text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT lower(a.email), a.role
  FROM public.admins a
  WHERE public.is_club_panel();
$$;

CREATE OR REPLACE FUNCTION public.membri_lista_pentru_rapoarte()
RETURNS TABLE (
  id uuid,
  email text,
  status text,
  cerut_la timestamptz,
  aprobat_la timestamptz,
  nume text,
  prenume text,
  telefon text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT m.id, m.email, m.status, m.cerut_la, m.aprobat_la, m.nume, m.prenume, m.telefon
  FROM public.membri m
  WHERE public.is_club_panel()
    AND m.status IN ('approved', 'invited')
  ORDER BY
    lower(coalesce(nullif(trim(m.nume), ''), m.email)),
    lower(coalesce(nullif(trim(m.prenume), ''), '')),
    lower(m.email);
$$;

DROP POLICY IF EXISTS "Club admins read rapoarte_tura_pesteri_club" ON public.rapoarte_tura_pesteri_club;
CREATE POLICY "Club admins read rapoarte_tura_pesteri_club"
  ON public.rapoarte_tura_pesteri_club FOR SELECT TO authenticated
  USING (public.is_club_panel());

DROP POLICY IF EXISTS "Club admins insert rapoarte_tura_pesteri_club" ON public.rapoarte_tura_pesteri_club;
CREATE POLICY "Club admins insert rapoarte_tura_pesteri_club"
  ON public.rapoarte_tura_pesteri_club FOR INSERT TO authenticated
  WITH CHECK (public.is_club_panel());

DROP POLICY IF EXISTS "Club admins delete rapoarte_tura_pesteri_club" ON public.rapoarte_tura_pesteri_club;
CREATE POLICY "Club admins delete rapoarte_tura_pesteri_club"
  ON public.rapoarte_tura_pesteri_club FOR DELETE TO authenticated
  USING (public.is_club_panel());

CREATE OR REPLACE FUNCTION public.membru_set_rol(p_email text, p_rol text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(p_email));
  v_actor uuid := auth.uid();
  v_actor_email text;
  v_admin_count integer;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Acces interzis.';
  END IF;

  SELECT lower(u.email) INTO v_actor_email
  FROM auth.users u
  WHERE u.id = auth.uid();

  IF v_email IS NULL OR v_email = '' THEN
    RAISE EXCEPTION 'Email invalid.';
  END IF;

  IF v_actor_email IS NOT NULL AND v_email = v_actor_email THEN
    RAISE EXCEPTION 'Nu îți poți modifica propriul rol.';
  END IF;

  IF p_rol NOT IN ('membru_club', 'editor', 'moderator', 'administrator', 'suspendat') THEN
    RAISE EXCEPTION 'Rol invalid.';
  END IF;

  IF p_rol IN ('administrator', 'moderator') AND NOT public.is_administrator() THEN
    RAISE EXCEPTION 'Doar administratorii pot seta acest rol.';
  END IF;

  IF NOT public.is_administrator()
    AND EXISTS (
      SELECT 1 FROM public.admins a
      WHERE lower(a.email) = v_email AND a.role IN ('admin', 'moderator')
    )
  THEN
    RAISE EXCEPTION 'Nu poți modifica rolul acestui cont.';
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

  IF p_rol = 'moderator' THEN
    UPDATE public.membri m
    SET
      status = 'approved',
      aprobat_la = coalesce(m.aprobat_la, now()),
      aprobat_de = coalesce(m.aprobat_de, v_actor),
      respins_la = NULL
    WHERE lower(m.email) = v_email;

    INSERT INTO public.admins (email, role)
    VALUES (v_email, 'moderator')
    ON CONFLICT (email) DO UPDATE SET role = 'moderator';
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
