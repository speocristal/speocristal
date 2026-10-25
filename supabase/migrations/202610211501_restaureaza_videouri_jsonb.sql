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
        videouri_youtube = public.normalize_videouri_youtube_json(v_rand->'videouri_youtube'),
        created_at = COALESCE(r.created_at, n.created_at)
      FROM jsonb_populate_record(NULL::public.noutati, v_rand - 'videouri_youtube') AS r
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
        public.normalize_videouri_youtube_json(v_rand->'videouri_youtube'),
        COALESCE(r.created_at, now())
      FROM jsonb_populate_record(NULL::public.noutati, v_rand - 'videouri_youtube') AS r;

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
        videouri_youtube = public.normalize_videouri_youtube_json(v_rand->'videouri_youtube'),
        dezvoltare_m = r.dezvoltare_m,
        denivelare_total_m = r.denivelare_total_m,
        denivelare_pozitiva_m = r.denivelare_pozitiva_m,
        denivelare_negativa_m = r.denivelare_negativa_m,
        extensie_m = r.extensie_m,
        altitudine_absoluta_m = r.altitudine_absoluta_m,
        altitudine_relativa_m = r.altitudine_relativa_m,
        created_at = COALESCE(r.created_at, p.created_at)
      FROM jsonb_populate_record(NULL::public.pesteri, v_rand - 'videouri_youtube') AS r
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
        public.normalize_videouri_youtube_json(v_rand->'videouri_youtube'),
        r.dezvoltare_m,
        r.denivelare_total_m,
        r.denivelare_pozitiva_m,
        r.denivelare_negativa_m,
        r.extensie_m,
        r.altitudine_absoluta_m,
        r.altitudine_relativa_m,
        COALESCE(r.created_at, now())
      FROM jsonb_populate_record(NULL::public.pesteri, v_rand - 'videouri_youtube') AS r;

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
