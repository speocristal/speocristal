-- Completări multiple: câte un rând per utilizator (raport_id + user_id).

CREATE TABLE IF NOT EXISTS public.rapoarte_tura_completari (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  raport_id integer NOT NULL REFERENCES public.rapoarte_tura (id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  autor text NOT NULL,
  completare text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rapoarte_tura_completari_raport_user_key UNIQUE (raport_id, user_id)
);

CREATE INDEX IF NOT EXISTS rapoarte_tura_completari_raport_id_idx
  ON public.rapoarte_tura_completari (raport_id);

COMMENT ON TABLE public.rapoarte_tura_completari IS 'Observații per membru (nu întocmitul) la raport de tură';

ALTER TABLE public.rapoarte_tura_completari ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rapoarte_tura_completari_select ON public.rapoarte_tura_completari;
CREATE POLICY rapoarte_tura_completari_select
  ON public.rapoarte_tura_completari
  FOR SELECT
  TO authenticated
  USING (public.is_club_panel() OR public.is_membru_aprobat());

-- Migrare completare unică (dacă putem lega user_id după nume).
INSERT INTO public.rapoarte_tura_completari (raport_id, user_id, autor, completare, created_at, updated_at)
SELECT
  r.id,
  m.user_id,
  trim(r.completat_de),
  coalesce(r.completare, ''),
  coalesce(r.completat_la, r.updated_at),
  coalesce(r.completat_la, r.updated_at)
FROM public.rapoarte_tura r
INNER JOIN public.membri m ON m.user_id IS NOT NULL
  AND lower(trim(concat_ws(' ', m.prenume, m.nume))) = lower(trim(r.completat_de))
WHERE r.sters_la IS NULL
  AND r.completat_de IS NOT NULL
  AND trim(r.completat_de) <> ''
  AND coalesce(trim(r.completare), '') <> ''
ON CONFLICT (raport_id, user_id) DO NOTHING;

UPDATE public.rapoarte_tura
SET
  completare = NULL,
  completat_de = NULL,
  completat_la = NULL
WHERE completat_de IS NOT NULL;

CREATE OR REPLACE FUNCTION public.raport_tura_salveaza_completare(
  p_raport_id integer,
  p_completare text,
  p_galerie text[] DEFAULT '{}'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_intocmit text;
  v_actor text;
  v_uid uuid := auth.uid();
  v_body text := trim(coalesce(p_completare, ''));
  v_galerie text[];
  v_galerie_len integer;
BEGIN
  IF NOT (public.is_club_panel() OR public.is_membru_aprobat()) THEN
    RAISE EXCEPTION 'Acces interzis.';
  END IF;

  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Nu s-a putut identifica utilizatorul.';
  END IF;

  IF p_raport_id IS NULL OR p_raport_id <= 0 THEN
    RAISE EXCEPTION 'Id raport invalid.';
  END IF;

  v_galerie := coalesce(p_galerie, '{}');
  v_galerie_len := coalesce(array_length(v_galerie, 1), 0);

  IF v_galerie_len > 15 THEN
    RAISE EXCEPTION 'Galeria poate avea cel mult 15 imagini.';
  END IF;

  IF v_body = '' AND v_galerie_len = 0 THEN
    RAISE EXCEPTION 'Adaugă text sau cel puțin o imagine.';
  END IF;

  SELECT r.intocmit INTO v_intocmit
  FROM public.rapoarte_tura r
  WHERE r.id = p_raport_id AND r.sters_la IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Raportul nu a fost găsit.';
  END IF;

  v_actor := public.raport_tura_actor_nume();
  IF v_actor = '' THEN
    RAISE EXCEPTION 'Nu s-a putut identifica utilizatorul.';
  END IF;

  IF lower(trim(v_actor)) = lower(trim(v_intocmit)) THEN
    RAISE EXCEPTION 'Întocmitul poate edita raportul din Editează, nu prin completare.';
  END IF;

  INSERT INTO public.rapoarte_tura_completari (raport_id, user_id, autor, completare, updated_at)
  VALUES (p_raport_id, v_uid, v_actor, coalesce(v_body, ''), now())
  ON CONFLICT (raport_id, user_id) DO UPDATE
  SET
    autor = EXCLUDED.autor,
    completare = EXCLUDED.completare,
    updated_at = now();

  UPDATE public.rapoarte_tura r
  SET
    galerie = v_galerie,
    completare_galerie = '{}',
    updated_at = now()
  WHERE r.id = p_raport_id AND r.sters_la IS NULL;
END;
$$;
