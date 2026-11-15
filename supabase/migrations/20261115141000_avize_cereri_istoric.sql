-- Istoric cereri trimise și consum atomic al unei intrări pentru fiecare cavitate selectată.

CREATE TABLE public.avize_cereri (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_token UUID NOT NULL UNIQUE,
  an INTEGER NOT NULL REFERENCES public.avize_ani(an) ON UPDATE CASCADE,
  autor TEXT NOT NULL CHECK (btrim(autor) <> ''),
  trimisa_de_email TEXT NOT NULL CHECK (btrim(trimisa_de_email) <> ''),
  destinatar TEXT NOT NULL CHECK (btrim(destinatar) <> ''),
  contacte JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(contacte) = 'array'),
  mesaj TEXT NOT NULL CHECK (btrim(mesaj) <> ''),
  resend_id TEXT,
  trimisa_la TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.avize_cereri_cavitati (
  cerere_id BIGINT NOT NULL REFERENCES public.avize_cereri(id) ON DELETE CASCADE,
  aviz_cavitate_id INTEGER NOT NULL REFERENCES public.avize_cavitati(id) ON DELETE RESTRICT,
  denumire_cavitate TEXT NOT NULL,
  nr_inventar TEXT NOT NULL,
  intrari_inainte INTEGER NOT NULL CHECK (intrari_inainte > 0),
  intrari_dupa INTEGER NOT NULL CHECK (intrari_dupa >= 0),
  PRIMARY KEY (cerere_id, aviz_cavitate_id)
);

CREATE INDEX avize_cereri_an_trimisa_la_idx
  ON public.avize_cereri (an, trimisa_la DESC);

CREATE INDEX avize_cereri_cavitati_aviz_idx
  ON public.avize_cereri_cavitati (aviz_cavitate_id, cerere_id DESC);

ALTER TABLE public.avize_cereri ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.avize_cereri_cavitati ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Administrators read avize_cereri"
  ON public.avize_cereri
  FOR SELECT
  TO authenticated
  USING (public.is_administrator());

CREATE POLICY "Administrators read avize_cereri_cavitati"
  ON public.avize_cereri_cavitati
  FOR SELECT
  TO authenticated
  USING (public.is_administrator());

COMMENT ON TABLE public.avize_cereri IS
  'Cereri de intrare trimise prin email din registrul CPS.';
COMMENT ON TABLE public.avize_cereri_cavitati IS
  'Cavitățile incluse într-o cerere și soldul intrărilor înainte/după trimitere.';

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

  -- Aceeași ordine de blocare previne conflictele între trimiteri simultane.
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
