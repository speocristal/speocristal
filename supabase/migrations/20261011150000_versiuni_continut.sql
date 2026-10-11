-- Ultimele două variante ale unei noutăți sau peșteri, înainte de modificare sau ștergere.
-- Rândul live rămâne versiunea curentă. Snapshot-ul ține și căile pozelor; fișierele stau în R2.

CREATE TABLE IF NOT EXISTS public.versiuni_continut (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  entitate text NOT NULL CHECK (entitate IN ('noutate', 'pestera')),
  entitate_id integer NOT NULL,
  snapshot jsonb NOT NULL,
  creat_la timestamptz NOT NULL DEFAULT clock_timestamp(),
  creat_de uuid,
  creat_de_email text
);

CREATE INDEX IF NOT EXISTS versiuni_continut_lookup_idx
  ON public.versiuni_continut (entitate, entitate_id, creat_la DESC);

COMMENT ON TABLE public.versiuni_continut IS
  'Ultimele două variante anterioare pentru noutăți și peșteri.';

ALTER TABLE public.versiuni_continut ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read versiuni_continut" ON public.versiuni_continut;
CREATE POLICY "Admins can read versiuni_continut"
  ON public.versiuni_continut
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.snapshot_noutate(p_id integer)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'rand', to_jsonb(n),
    'pestera_ids', COALESCE(
      (
        SELECT jsonb_agg(np.pestera_id ORDER BY np.pestera_id)
        FROM public.noutati_pesteri AS np
        WHERE np.noutate_id = n.id
      ),
      '[]'::jsonb
    )
  )
  FROM public.noutati AS n
  WHERE n.id = p_id;
$$;

CREATE OR REPLACE FUNCTION public.snapshot_pestera(p_id integer)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object('rand', to_jsonb(p))
  FROM public.pesteri AS p
  WHERE p.id = p_id;
$$;

CREATE OR REPLACE FUNCTION public.salveaza_versiune_continut(
  p_entitate text,
  p_entitate_id integer,
  p_snapshot jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
BEGIN
  IF p_snapshot IS NULL THEN
    RETURN;
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext(p_entitate),
    p_entitate_id
  );

  IF EXISTS (
    SELECT 1
    FROM public.versiuni_continut AS v
    WHERE v.entitate = p_entitate
      AND v.entitate_id = p_entitate_id
      AND v.snapshot = p_snapshot
      AND v.id = (
        SELECT v2.id
        FROM public.versiuni_continut AS v2
        WHERE v2.entitate = p_entitate
          AND v2.entitate_id = p_entitate_id
        ORDER BY v2.creat_la DESC, v2.id DESC
        LIMIT 1
      )
  ) THEN
    RETURN;
  END IF;

  v_email := nullif(lower(coalesce(auth.jwt() ->> 'email', '')), '');

  INSERT INTO public.versiuni_continut (
    entitate, entitate_id, snapshot, creat_la, creat_de, creat_de_email
  )
  VALUES (
    p_entitate, p_entitate_id, p_snapshot, clock_timestamp(), auth.uid(), v_email
  );

  DELETE FROM public.versiuni_continut AS v
  WHERE v.id IN (
    SELECT v2.id
    FROM public.versiuni_continut AS v2
    WHERE v2.entitate = p_entitate
      AND v2.entitate_id = p_entitate_id
    ORDER BY v2.creat_la DESC, v2.id DESC
    OFFSET 2
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.arhiveaza_noutate_curenta(p_id integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Doar administratorii pot păstra versiuni.';
  END IF;

  PERFORM public.salveaza_versiune_continut(
    'noutate',
    p_id,
    public.snapshot_noutate(p_id)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.noutati_versiune_inainte_de_schimbare()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE'
    AND to_jsonb(OLD) - 'updated_at' = to_jsonb(NEW) - 'updated_at' THEN
    RETURN NEW;
  END IF;

  PERFORM public.salveaza_versiune_continut(
    'noutate',
    OLD.id,
    public.snapshot_noutate(OLD.id)
  );

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.pesteri_versiune_inainte_de_schimbare()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE'
    AND to_jsonb(OLD) - 'updated_at' = to_jsonb(NEW) - 'updated_at' THEN
    RETURN NEW;
  END IF;

  PERFORM public.salveaza_versiune_continut(
    'pestera',
    OLD.id,
    public.snapshot_pestera(OLD.id)
  );

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS noutati_versiune_inainte_de_schimbare ON public.noutati;
CREATE TRIGGER noutati_versiune_inainte_de_schimbare
  BEFORE UPDATE OR DELETE ON public.noutati
  FOR EACH ROW
  EXECUTE FUNCTION public.noutati_versiune_inainte_de_schimbare();

DROP TRIGGER IF EXISTS pesteri_versiune_inainte_de_schimbare ON public.pesteri;
CREATE TRIGGER pesteri_versiune_inainte_de_schimbare
  BEFORE UPDATE OR DELETE ON public.pesteri
  FOR EACH ROW
  EXECUTE FUNCTION public.pesteri_versiune_inainte_de_schimbare();

CREATE OR REPLACE FUNCTION public.restaureaza_legaturi_noutate(
  p_noutate_id integer,
  p_snapshot jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.noutati_pesteri
  WHERE noutate_id = p_noutate_id;

  INSERT INTO public.noutati_pesteri (noutate_id, pestera_id)
  SELECT p_noutate_id, legatura.pestera_id
  FROM (
    SELECT DISTINCT t.pid_text::integer AS pestera_id
    FROM jsonb_array_elements_text(COALESCE(p_snapshot -> 'pestera_ids', '[]'::jsonb)) AS t(pid_text)
    WHERE t.pid_text ~ '^[0-9]+$'
  ) AS legatura
  JOIN public.pesteri AS p ON p.id = legatura.pestera_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.restaureaza_versiune_continut(p_versiune_id bigint)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v public.versiuni_continut%ROWTYPE;
  v_rand jsonb;
  v_exista boolean;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Doar administratorii pot restaura versiuni.';
  END IF;

  SELECT * INTO v
  FROM public.versiuni_continut
  WHERE id = p_versiune_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Versiunea nu există.';
  END IF;

  v_rand := v.snapshot -> 'rand';
  IF v_rand IS NULL OR jsonb_typeof(v_rand) <> 'object' THEN
    RAISE EXCEPTION 'Versiunea este incompletă.';
  END IF;

  IF v.entitate = 'noutate' THEN
    SELECT EXISTS (SELECT 1 FROM public.noutati WHERE id = v.entitate_id) INTO v_exista;

    IF v_exista THEN
      PERFORM public.salveaza_versiune_continut(
        'noutate',
        v.entitate_id,
        public.snapshot_noutate(v.entitate_id)
      );

      UPDATE public.noutati AS n
      SET
        titlu = r.titlu,
        subtitlu = r.subtitlu,
        etichete = COALESCE(r.etichete, '{}'::text[]),
        data_afisata = r.data_afisata,
        rezumat = r.rezumat,
        continut = COALESCE(r.continut, ''),
        galerie = COALESCE(r.galerie, '{}'::text[]),
        slug = r.slug,
        imagine_coperta = r.imagine_coperta,
        videouri_youtube = COALESCE(r.videouri_youtube, '{}'::text[]),
        created_at = COALESCE(r.created_at, n.created_at)
      FROM jsonb_populate_record(NULL::public.noutati, v_rand) AS r
      WHERE n.id = v.entitate_id;
    ELSE
      INSERT INTO public.noutati (
        id,
        titlu,
        subtitlu,
        etichete,
        data_afisata,
        rezumat,
        continut,
        galerie,
        slug,
        imagine_coperta,
        videouri_youtube,
        created_at
      )
      SELECT
        v.entitate_id,
        r.titlu,
        r.subtitlu,
        COALESCE(r.etichete, '{}'::text[]),
        r.data_afisata,
        r.rezumat,
        COALESCE(r.continut, ''),
        COALESCE(r.galerie, '{}'::text[]),
        r.slug,
        r.imagine_coperta,
        COALESCE(r.videouri_youtube, '{}'::text[]),
        COALESCE(r.created_at, now())
      FROM jsonb_populate_record(NULL::public.noutati, v_rand) AS r;

      PERFORM setval(
        pg_get_serial_sequence('public.noutati', 'id')::regclass,
        GREATEST(
          COALESCE((SELECT MAX(id) FROM public.noutati), 1),
          (SELECT last_value FROM public.noutati_id_seq)
        )
      );
    END IF;

    PERFORM public.restaureaza_legaturi_noutate(v.entitate_id, v.snapshot);
  ELSIF v.entitate = 'pestera' THEN
    SELECT EXISTS (SELECT 1 FROM public.pesteri WHERE id = v.entitate_id) INTO v_exista;

    IF v_exista THEN
      PERFORM public.salveaza_versiune_continut(
        'pestera',
        v.entitate_id,
        public.snapshot_pestera(v.entitate_id)
      );

      UPDATE public.pesteri AS p
      SET
        titlu = r.titlu,
        slug = r.slug,
        rezumat = r.rezumat,
        locatie = r.locatie,
        descriere = COALESCE(r.descriere, ''),
        imagine_coperta = r.imagine_coperta,
        galerie = COALESCE(r.galerie, '{}'::text[]),
        videouri_youtube = COALESCE(r.videouri_youtube, '{}'::text[]),
        dezvoltare_m = r.dezvoltare_m,
        denivelare_total_m = r.denivelare_total_m,
        denivelare_pozitiva_m = r.denivelare_pozitiva_m,
        denivelare_negativa_m = r.denivelare_negativa_m,
        extensie_m = r.extensie_m,
        altitudine_absoluta_m = r.altitudine_absoluta_m,
        altitudine_relativa_m = r.altitudine_relativa_m,
        created_at = COALESCE(r.created_at, p.created_at)
      FROM jsonb_populate_record(NULL::public.pesteri, v_rand) AS r
      WHERE p.id = v.entitate_id;
    ELSE
      INSERT INTO public.pesteri (
        id,
        titlu,
        slug,
        rezumat,
        locatie,
        descriere,
        imagine_coperta,
        galerie,
        videouri_youtube,
        dezvoltare_m,
        denivelare_total_m,
        denivelare_pozitiva_m,
        denivelare_negativa_m,
        extensie_m,
        altitudine_absoluta_m,
        altitudine_relativa_m,
        created_at
      )
      SELECT
        v.entitate_id,
        r.titlu,
        r.slug,
        r.rezumat,
        r.locatie,
        COALESCE(r.descriere, ''),
        r.imagine_coperta,
        COALESCE(r.galerie, '{}'::text[]),
        COALESCE(r.videouri_youtube, '{}'::text[]),
        r.dezvoltare_m,
        r.denivelare_total_m,
        r.denivelare_pozitiva_m,
        r.denivelare_negativa_m,
        r.extensie_m,
        r.altitudine_absoluta_m,
        r.altitudine_relativa_m,
        COALESCE(r.created_at, now())
      FROM jsonb_populate_record(NULL::public.pesteri, v_rand) AS r;

      PERFORM setval(
        pg_get_serial_sequence('public.pesteri', 'id')::regclass,
        GREATEST(
          COALESCE((SELECT MAX(id) FROM public.pesteri), 1),
          (SELECT last_value FROM public.pesteri_id_seq)
        )
      );
    END IF;
  ELSE
    RAISE EXCEPTION 'Tip de conținut necunoscut.';
  END IF;

  DELETE FROM public.versiuni_continut
  WHERE id = p_versiune_id;

  RETURN jsonb_build_object(
    'entitate', v.entitate,
    'entitate_id', v.entitate_id
  );
EXCEPTION
  WHEN unique_violation THEN
    IF SQLERRM ILIKE '%slug%' THEN
      RAISE EXCEPTION 'Slug-ul din versiunea anterioară este deja folosit.'
        USING ERRCODE = '23505';
    END IF;
    RAISE;
END;
$$;

REVOKE ALL ON FUNCTION public.snapshot_noutate(integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.snapshot_pestera(integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.salveaza_versiune_continut(text, integer, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.noutati_versiune_inainte_de_schimbare() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.pesteri_versiune_inainte_de_schimbare() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.restaureaza_legaturi_noutate(integer, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.arhiveaza_noutate_curenta(integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.restaureaza_versiune_continut(bigint) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.arhiveaza_noutate_curenta(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.restaureaza_versiune_continut(bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.noutati_versiune_inainte_de_schimbare() TO authenticated;
GRANT EXECUTE ON FUNCTION public.pesteri_versiune_inainte_de_schimbare() TO authenticated;
