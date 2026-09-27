-- Actualizează denumirea clubului în conținutul editabil din DB.
UPDATE public.pagini_hero
SET eticheta = 'Clubul de Speologie Cristal Oradea'
WHERE eticheta = 'Club Speologic Cristal · Oradea';

UPDATE public.pagini_hero
SET meta_title = 'Clubul de Speologie Cristal Oradea'
WHERE meta_title = 'Club Speologic Cristal';

UPDATE public.pagini_hero
SET meta_description = REPLACE(meta_description, 'Clubul Speologic Cristal din Oradea', 'Clubul de Speologie Cristal Oradea')
WHERE meta_description LIKE '%Clubul Speologic Cristal din Oradea%';

UPDATE public.pagini_hero
SET meta_description = REPLACE(meta_description, 'Clubului Speologic Cristal din Oradea', 'Clubului de Speologie Cristal Oradea')
WHERE meta_description LIKE '%Clubului Speologic Cristal din Oradea%';

UPDATE public.pagini_hero
SET meta_description = REPLACE(meta_description, 'Clubului Speologic Cristal Oradea', 'Clubului de Speologie Cristal Oradea')
WHERE meta_description LIKE '%Clubului Speologic Cristal Oradea%';

UPDATE public.pagini_hero
SET meta_description = REPLACE(meta_description, 'Clubul Speologic Cristal Oradea', 'Clubul de Speologie Cristal Oradea')
WHERE meta_description LIKE '%Clubul Speologic Cristal Oradea%';

UPDATE public.pagini_hero
SET meta_description = REPLACE(meta_description, 'Clubului Speologic Cristal', 'Clubului de Speologie Cristal Oradea')
WHERE meta_description LIKE '%Clubului Speologic Cristal%';

UPDATE public.istorie_sectiune_intro
SET continut = REPLACE(
  continut,
  'Clubul Speologic Cristal din Oradea',
  'Clubul de Speologie Cristal Oradea'
)
WHERE continut LIKE '%Clubul Speologic Cristal din Oradea%';

UPDATE public.contact_settings
SET whatsapp_mesaj = REPLACE(
  whatsapp_mesaj,
  'Clubul Speologic Cristal',
  'Clubul de Speologie Cristal Oradea'
)
WHERE whatsapp_mesaj LIKE '%Clubul Speologic Cristal%';

UPDATE public.pesteri
SET descriere = REPLACE(
  descriere,
  'Clubului Speologic Cristal',
  'Clubului de Speologie Cristal Oradea'
)
WHERE descriere LIKE '%Clubului Speologic Cristal%';
