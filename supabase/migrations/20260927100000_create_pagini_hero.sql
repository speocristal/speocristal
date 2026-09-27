-- Header-uri (hero) pentru paginile principale ale site-ului
CREATE TABLE IF NOT EXISTS public.pagini_hero (
  slug TEXT PRIMARY KEY CHECK (
    slug IN ('acasa', 'noutati', 'pesteri', 'istorie', 'contact')
  ),
  eticheta TEXT NOT NULL,
  titlu TEXT NOT NULL,
  titlu_linie2 TEXT,
  titlu_sufix TEXT NOT NULL DEFAULT '.',
  descriere TEXT NOT NULL DEFAULT '',
  cta_text TEXT NOT NULL DEFAULT '',
  cta_href TEXT NOT NULL DEFAULT '#',
  cta2_text TEXT,
  cta2_href TEXT,
  footer_stanga TEXT NOT NULL DEFAULT '',
  imagine_url TEXT,
  imagine_alt TEXT NOT NULL DEFAULT '',
  card_eticheta TEXT,
  card_text TEXT,
  meta_title TEXT,
  meta_description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.pagini_hero ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read pagini_hero"
  ON public.pagini_hero
  FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert pagini_hero"
  ON public.pagini_hero
  FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update pagini_hero"
  ON public.pagini_hero
  FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete pagini_hero"
  ON public.pagini_hero
  FOR DELETE
  USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.update_pagini_hero_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_pagini_hero_updated_at_trigger
  BEFORE UPDATE ON public.pagini_hero
  FOR EACH ROW
  EXECUTE FUNCTION public.update_pagini_hero_updated_at();

INSERT INTO public.pagini_hero (
  slug,
  eticheta,
  titlu,
  titlu_linie2,
  titlu_sufix,
  descriere,
  cta_text,
  cta_href,
  cta2_text,
  cta2_href,
  footer_stanga,
  imagine_alt,
  card_eticheta,
  card_text,
  meta_title,
  meta_description
) VALUES
  (
    'acasa',
    'Club Speologic Cristal · Oradea',
    'Dincolo de',
    'suprafață.',
    '.',
    'Explorăm peșteri, învățăm unii de la alții și descoperim ce se ascunde sub munte.',
    'Descoperă clubul',
    '#despre',
    'Vino cu noi',
    '/contact',
    '',
    'Speolog în lumina caldă de la intrarea unei peșteri',
    'În peșteră',
    'Curiozitatea ne duce mai departe.',
    'Club Speologic Cristal',
    'Clubul Speologic Cristal din Oradea. Explorăm peșteri, învățăm împreună și descoperim lumea subterană.'
  ),
  (
    'noutati',
    'Jurnalul clubului · Oradea',
    'Noutăți',
    NULL,
    '.',
    'Ieșiri, descoperiri și oameni. Însemnări din viața Clubului Speologic Cristal.',
    'Explorează articolele',
    '#articole',
    NULL,
    NULL,
    'Din teren, pentru cei curioși',
    'Priveliște către pădure din gura unei peșteri',
    NULL,
    NULL,
    'Noutăți',
    'Noutăți, explorări și viața Clubului Speologic Cristal Oradea.'
  ),
  (
    'pesteri',
    'Sub munte · din arhiva Cristal',
    'Peșteri',
    NULL,
    '.',
    'Locuri pe care le-am explorat sau documentat, din Apuseni și nu numai.',
    'Descoperă peșterile',
    '#catalog',
    NULL,
    NULL,
    'Explorare și documentare',
    'Lumină naturală în interiorul unei peșteri',
    NULL,
    NULL,
    'Peșteri',
    'Peșteri explorate și documentate de Clubul Speologic Cristal Oradea.'
  ),
  (
    'istorie',
    'Club Speologic Cristal · Oradea',
    'Urmele noastre',
    NULL,
    '.',
    'O cronologie a oamenilor, întâlnirilor și descoperirilor care au construit clubul.',
    'Parcurge cronologia',
    '#cronologie',
    NULL,
    NULL,
    'Din arhiva clubului',
    'Siluetă de explorator într-o peșteră',
    NULL,
    NULL,
    'Istorie',
    'Cronologia Clubului Speologic Cristal Oradea.'
  ),
  (
    'contact',
    'Club Speologic Cristal · Oradea',
    'Hai să vorbim',
    NULL,
    '.',
    'Curios despre speologie, club sau o viitoare ieșire? Scrie-ne și începem de aici.',
    'Trimite un e-mail',
    'mailto:contact@speocristal.ro',
    NULL,
    NULL,
    'Oradea · România',
    'Intrarea într-o peșteră, luminată de soare',
    NULL,
    NULL,
    'Contact',
    'Scrie Clubului Speologic Cristal din Oradea.'
  )
ON CONFLICT (slug) DO NOTHING;

COMMENT ON TABLE public.pagini_hero IS 'Conținut hero pentru paginile principale (non-detaliu)';
