-- Galerie video raport: [{ "id": "youtubeId", "descriere": "..." }], ordinea = ordinea din array.

ALTER TABLE public.rapoarte_tura
  ADD COLUMN IF NOT EXISTS videouri_youtube_json jsonb NOT NULL DEFAULT '[]';

DO $$
DECLARE
  r RECORD;
  payload jsonb;
BEGIN
  FOR r IN
    SELECT id, videouri_youtube
    FROM public.rapoarte_tura
    WHERE pg_typeof(videouri_youtube)::text = 'text[]'
  LOOP
    SELECT COALESCE(
      jsonb_agg(jsonb_build_object('id', v, 'descriere', '') ORDER BY ord),
      '[]'::jsonb
    )
    INTO payload
    FROM unnest(r.videouri_youtube::text[]) WITH ORDINALITY AS t(v, ord);

    UPDATE public.rapoarte_tura
    SET videouri_youtube_json = payload
    WHERE id = r.id;
  END LOOP;
END $$;

ALTER TABLE public.rapoarte_tura DROP COLUMN IF EXISTS videouri_youtube;

ALTER TABLE public.rapoarte_tura
  RENAME COLUMN videouri_youtube_json TO videouri_youtube;

COMMENT ON COLUMN public.rapoarte_tura.videouri_youtube IS
  'Galerie video: array JSON [{ id, descriere }] — ordinea din array.';
