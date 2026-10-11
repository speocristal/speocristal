-- Vizibilitate pagină publică (ex. /evenimente) — independent de conținutul listei.
ALTER TABLE public.pagini_hero
  ADD COLUMN IF NOT EXISTS publica boolean NOT NULL DEFAULT true;

COMMENT ON COLUMN public.pagini_hero.publica IS
  'Dacă false, ruta publică a paginii nu este afișată (404) și link-ul dispare din meniu.';
