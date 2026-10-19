ALTER TABLE public.pesteri_club
  ALTER COLUMN fisa_echipare TYPE TEXT[]
  USING CASE
    WHEN fisa_echipare IS NULL OR btrim(fisa_echipare) = '' THEN NULL
    ELSE ARRAY[fisa_echipare]
  END;

COMMENT ON COLUMN public.pesteri_club.fisa_echipare IS 'URL-uri fișe de echipare (imagini sau PDF) pe R2.';
