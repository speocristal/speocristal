ALTER TABLE public.pesteri_club
  ADD COLUMN IF NOT EXISTS google_maps_url TEXT;

COMMENT ON COLUMN public.pesteri_club.google_maps_url IS 'Link Google Maps (share) — opțional, alternativ sau împreună cu lat/lng.';
