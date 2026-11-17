-- Referințe bibliografice (cărți, articole) — text liber, pe lângă peșterile din registru.

ALTER TABLE public.articole_membru
  ADD COLUMN IF NOT EXISTS referinte_text TEXT NOT NULL DEFAULT '';

COMMENT ON COLUMN public.articole_membru.referinte_text IS
  'Referințe bibliografice (cărți, articole, surse) — text liber, câte un rând.';