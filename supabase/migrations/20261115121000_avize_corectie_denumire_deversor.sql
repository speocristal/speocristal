-- Prima linie din aviz CPS: „Sistemul Deversor…” e denumire cavitate, nu câmp separat.
UPDATE public.avize_cavitati
SET denumire_cavitate = 'Sistemul Deversor (P cu Tirbușon – Av. cu Buștean)'
WHERE nr_inventar = '3442/ Fără număr'
  AND (denumire_cavitate = '—' OR denumire_cavitate = '');

ALTER TABLE public.avize_cavitati
  DROP COLUMN IF EXISTS sistem_deversor;