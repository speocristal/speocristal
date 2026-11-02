-- Toate noutățile rămân draft până sunt publicate explicit din admin.

UPDATE public.noutati SET publicat = false WHERE publicat IS DISTINCT FROM false;

ALTER TABLE public.noutati
  ALTER COLUMN publicat SET DEFAULT false;
