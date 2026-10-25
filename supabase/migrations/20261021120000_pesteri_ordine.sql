-- Ordine manuală pentru lista publică de peșteri (site).

ALTER TABLE public.pesteri
  ADD COLUMN IF NOT EXISTS ordine integer NOT NULL DEFAULT 0;

WITH ranked AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY titlu ASC, id ASC) AS rn
  FROM public.pesteri
)
UPDATE public.pesteri p
SET ordine = ranked.rn
FROM ranked
WHERE p.id = ranked.id;

CREATE INDEX IF NOT EXISTS pesteri_ordine_id_idx ON public.pesteri (ordine ASC, id ASC);

COMMENT ON COLUMN public.pesteri.ordine IS 'Ordinea afișării pe /pesteri (1 = primul).';
