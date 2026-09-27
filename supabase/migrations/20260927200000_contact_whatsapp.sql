ALTER TABLE public.contact_setari
  ADD COLUMN IF NOT EXISTS whatsapp_persoana_id bigint REFERENCES public.contact_persoane (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS whatsapp_mesaj text NOT NULL DEFAULT 'Bună! Aș vrea să aflu mai multe despre Clubul Speologic Cristal.';

UPDATE public.contact_setari
SET whatsapp_persoana_id = (
  SELECT id FROM public.contact_persoane ORDER BY ordine, id LIMIT 1
)
WHERE whatsapp_persoana_id IS NULL;
