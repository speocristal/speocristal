-- Hero contact: rămâne „Hai să vorbim!” — copy-ul nou e doar în corpul paginii
UPDATE public.pagini_hero
SET
  titlu = 'Hai să vorbim!',
  titlu_sufix = '',
  descriere =
    'Vrei să afli mai multe despre speologie sau să vii cu noi pe teren? Scrie-ne și îți spunem cum poți participa.',
  cta_text = 'Trimite un e-mail',
  cta_href = 'mailto:contact@speocristal.ro',
  meta_description = 'Scrie Clubului de Speologie Cristal Oradea.'
WHERE slug = 'contact';
