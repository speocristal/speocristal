-- Diacritice în valorile categoriilor (etichete[0]).
UPDATE public.noutati
SET etichete = ARRAY['tură exterior']::text[]
WHERE etichete @> ARRAY['tura exterior']::text[];

UPDATE public.noutati
SET etichete = ARRAY['vizită']::text[]
WHERE etichete @> ARRAY['vizita']::text[];
