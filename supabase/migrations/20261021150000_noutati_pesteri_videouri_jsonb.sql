-- Galerie video noutăți + peșteri: [{ id, descriere }], ordinea din array.

CREATE OR REPLACE FUNCTION public.normalize_videouri_youtube_json(raw jsonb)
RETURNS jsonb
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN raw IS NULL OR raw = 'null'::jsonb THEN '[]'::jsonb
    WHEN jsonb_typeof(raw) = 'array'
      AND jsonb_array_length(raw) > 0
      AND jsonb_typeof(raw -> 0) = 'string' THEN (
      SELECT COALESCE(
        jsonb_agg(jsonb_build_object('id', elem, 'descriere', '') ORDER BY ord),
        '[]'::jsonb
      )
      FROM jsonb_array_elements_text(raw) WITH ORDINALITY AS t(elem, ord)
    )
    WHEN jsonb_typeof(raw) = 'array' THEN raw
    ELSE '[]'::jsonb
  END;
$$;

-- noutati
ALTER TABLE public.noutati
  ADD COLUMN IF NOT EXISTS videouri_youtube_json jsonb NOT NULL DEFAULT '[]';

DO $$
DECLARE
  r RECORD;
  payload jsonb;
BEGIN
  FOR r IN SELECT id, videouri_youtube FROM public.noutati LOOP
    SELECT COALESCE(
      jsonb_agg(jsonb_build_object('id', v, 'descriere', '') ORDER BY ord),
      '[]'::jsonb
    )
    INTO payload
    FROM unnest(r.videouri_youtube::text[]) WITH ORDINALITY AS t(v, ord);

    UPDATE public.noutati SET videouri_youtube_json = payload WHERE id = r.id;
  END LOOP;
END $$;

ALTER TABLE public.noutati DROP COLUMN videouri_youtube;
ALTER TABLE public.noutati RENAME COLUMN videouri_youtube_json TO videouri_youtube;

-- pesteri
ALTER TABLE public.pesteri
  ADD COLUMN IF NOT EXISTS videouri_youtube_json jsonb NOT NULL DEFAULT '[]';

DO $$
DECLARE
  r RECORD;
  payload jsonb;
BEGIN
  FOR r IN SELECT id, videouri_youtube FROM public.pesteri LOOP
    SELECT COALESCE(
      jsonb_agg(jsonb_build_object('id', v, 'descriere', '') ORDER BY ord),
      '[]'::jsonb
    )
    INTO payload
    FROM unnest(r.videouri_youtube::text[]) WITH ORDINALITY AS t(v, ord);

    UPDATE public.pesteri SET videouri_youtube_json = payload WHERE id = r.id;
  END LOOP;
END $$;

ALTER TABLE public.pesteri DROP COLUMN videouri_youtube;
ALTER TABLE public.pesteri RENAME COLUMN videouri_youtube_json TO videouri_youtube;

COMMENT ON COLUMN public.noutati.videouri_youtube IS
  'Galerie video: array JSON [{ id, descriere }].';
COMMENT ON COLUMN public.pesteri.videouri_youtube IS
  'Galerie video: array JSON [{ id, descriere }].';
