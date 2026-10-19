ALTER TABLE public.pesteri_club
  ADD COLUMN IF NOT EXISTS harta TEXT[];

COMMENT ON COLUMN public.pesteri_club.harta IS 'Hărți peșteră (imagini sau PDF) pe R2.';
