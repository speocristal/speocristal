-- Rollback: metadata document pe avize_ani, legătura pestera_club pe cavități,
-- și repară RPC cerere (fără aviz_id).

DROP INDEX IF EXISTS public.avize_cavitati_pestera_club_idx;

ALTER TABLE public.avize_cavitati
  DROP CONSTRAINT IF EXISTS avize_cavitati_pestera_club_id_fkey;

ALTER TABLE public.avize_cavitati
  DROP COLUMN IF EXISTS pestera_club_id;

DROP POLICY IF EXISTS "Administrators update avize_ani" ON public.avize_ani;

ALTER TABLE public.avize_ani
  DROP COLUMN IF EXISTS denumire_interna,
  DROP COLUMN IF EXISTS tip_document,
  DROP COLUMN IF EXISTS numar_document,
  DROP COLUMN IF EXISTS data_document,
  DROP COLUMN IF EXISTS valid_de_la,
  DROP COLUMN IF EXISTS valid_pana_la,
  DROP COLUMN IF EXISTS nr_intrari_aprobate,
  DROP COLUMN IF EXISTS nr_max_participanti,
  DROP COLUMN IF EXISTS activitati_permise,
  DROP COLUMN IF EXISTS sectoare_trasee_autorizate,
  DROP COLUMN IF EXISTS autoritati_notificare,
  DROP COLUMN IF EXISTS emailuri_notificare,
  DROP COLUMN IF EXISTS termen_notificare,
  DROP COLUMN IF EXISTS conditii_speciale,
  DROP COLUMN IF EXISTS documente_in_notificare,
  DROP COLUMN IF EXISTS mod_consum_intrari,
  DROP COLUMN IF EXISTS updated_at;

DROP TYPE IF EXISTS public.aviz_tip_document;

CREATE OR REPLACE FUNCTION public.aviz_cerere_inregistreaza(
  p_request_token UUID,
  p_aviz_ids INTEGER[],
  p_autor TEXT,
  p_contacte JSONB,
  p_mesaj TEXT,
  p_trimisa_de_email TEXT,
  p_destinatar TEXT,
  p_resend_id TEXT DEFAULT NULL
)
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_ids INTEGER[];
  v_count INTEGER;
  v_min_an INTEGER;
  v_max_an INTEGER;
  v_cerere_id BIGINT;
BEGIN
  IF NOT public.is_administrator() THEN
    RAISE EXCEPTION 'Acces interzis';
  END IF;

  SELECT id INTO v_cerere_id
  FROM public.avize_cereri
  WHERE request_token = p_request_token;
  IF v_cerere_id IS NOT NULL THEN
    RETURN v_cerere_id;
  END IF;

  v_ids := ARRAY(
    SELECT DISTINCT selected_id
    FROM unnest(COALESCE(p_aviz_ids, ARRAY[]::INTEGER[])) AS selected(selected_id)
    WHERE selected_id > 0
    ORDER BY selected_id
  );

  IF COALESCE(cardinality(v_ids), 0) = 0 THEN
    RAISE EXCEPTION 'Selectează cel puțin o cavitate';
  END IF;
  IF btrim(COALESCE(p_autor, '')) = '' THEN
    RAISE EXCEPTION 'Autorul este obligatoriu';
  END IF;
  IF jsonb_typeof(COALESCE(p_contacte, 'null'::jsonb)) <> 'array'
     OR jsonb_array_length(p_contacte) = 0 THEN
    RAISE EXCEPTION 'Selectează cel puțin un contact pentru urgențe';
  END IF;
  IF btrim(COALESCE(p_mesaj, '')) = '' THEN
    RAISE EXCEPTION 'Mesajul este obligatoriu';
  END IF;

  PERFORM id
  FROM public.avize_cavitati
  WHERE id = ANY(v_ids)
  ORDER BY id
  FOR UPDATE;

  SELECT count(*), min(an), max(an)
    INTO v_count, v_min_an, v_max_an
  FROM public.avize_cavitati
  WHERE id = ANY(v_ids);

  IF v_count <> cardinality(v_ids) THEN
    RAISE EXCEPTION 'Una dintre cavitățile selectate nu mai există';
  END IF;
  IF v_min_an <> v_max_an THEN
    RAISE EXCEPTION 'Cavitățile trebuie să aparțină aceluiași an de aviz';
  END IF;
  IF EXISTS (
    SELECT 1
    FROM public.avize_cavitati
    WHERE id = ANY(v_ids) AND intrari_ramase <= 0
  ) THEN
    RAISE EXCEPTION 'Una dintre cavitățile selectate nu mai are intrări disponibile';
  END IF;

  INSERT INTO public.avize_cereri (
    request_token,
    an,
    autor,
    trimisa_de_email,
    destinatar,
    contacte,
    mesaj,
    resend_id
  )
  VALUES (
    p_request_token,
    v_min_an,
    btrim(p_autor),
    lower(btrim(p_trimisa_de_email)),
    lower(btrim(p_destinatar)),
    p_contacte,
    btrim(p_mesaj),
    NULLIF(btrim(COALESCE(p_resend_id, '')), '')
  )
  RETURNING id INTO v_cerere_id;

  INSERT INTO public.avize_cereri_cavitati (
    cerere_id,
    aviz_cavitate_id,
    denumire_cavitate,
    nr_inventar,
    intrari_inainte,
    intrari_dupa
  )
  SELECT
    v_cerere_id,
    id,
    denumire_cavitate,
    nr_inventar,
    intrari_ramase,
    intrari_ramase - 1
  FROM public.avize_cavitati
  WHERE id = ANY(v_ids);

  UPDATE public.avize_cavitati
  SET intrari_ramase = intrari_ramase - 1
  WHERE id = ANY(v_ids);

  RETURN v_cerere_id;
END;
$$;

REVOKE ALL ON FUNCTION public.aviz_cerere_inregistreaza(
  UUID, INTEGER[], TEXT, JSONB, TEXT, TEXT, TEXT, TEXT
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.aviz_cerere_inregistreaza(
  UUID, INTEGER[], TEXT, JSONB, TEXT, TEXT, TEXT, TEXT
) TO authenticated;