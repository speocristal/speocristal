-- Categorii predefinite pentru noutăți (etichete[0]: explorare, documentare, …).
UPDATE public.noutati
SET etichete = ARRAY['explorare']::text[]
WHERE etichete IS NULL OR cardinality(etichete) = 0;
