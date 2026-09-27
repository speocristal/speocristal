UPDATE public.pagini_hero
SET
  meta_title = 'Despre noi',
  meta_description = COALESCE(
    NULLIF(trim(meta_description), ''),
    'Povestea Clubului Speologic Cristal Oradea — context, oameni și cronologie.'
  )
WHERE slug = 'istorie';
