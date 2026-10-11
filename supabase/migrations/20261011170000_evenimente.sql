-- Evenimente club (ieșiri, întâlniri, tabere)
CREATE TABLE IF NOT EXISTS public.evenimente (
  id SERIAL PRIMARY KEY,
  titlu TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  data_inceput DATE NOT NULL,
  ora_inceput TIME NOT NULL DEFAULT '10:00',
  data_sfarsit DATE,
  ora_sfarsit TIME,
  locatie TEXT,
  rezumat TEXT,
  descriere TEXT NOT NULL DEFAULT '',
  imagine_coperta TEXT,
  publicat BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  CONSTRAINT evenimente_sfarsit_dupa_inceput CHECK (
    data_sfarsit IS NULL
    OR data_sfarsit > data_inceput
    OR (data_sfarsit = data_inceput AND (ora_sfarsit IS NULL OR ora_sfarsit >= ora_inceput))
  )
);

CREATE INDEX IF NOT EXISTS evenimente_data_inceput_idx
  ON public.evenimente (data_inceput DESC, ora_inceput DESC);

ALTER TABLE public.evenimente ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read published evenimente"
  ON public.evenimente
  FOR SELECT
  USING (publicat = true);

CREATE POLICY "Admins can read all evenimente"
  ON public.evenimente
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can insert evenimente"
  ON public.evenimente
  FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update evenimente"
  ON public.evenimente
  FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete evenimente"
  ON public.evenimente
  FOR DELETE
  USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.update_evenimente_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_evenimente_updated_at_trigger ON public.evenimente;
CREATE TRIGGER update_evenimente_updated_at_trigger
  BEFORE UPDATE ON public.evenimente
  FOR EACH ROW
  EXECUTE FUNCTION public.update_evenimente_updated_at();

COMMENT ON TABLE public.evenimente IS 'Evenimente și ieșiri publicate pe site';

ALTER TABLE public.pagini_hero DROP CONSTRAINT IF EXISTS pagini_hero_slug_check;
ALTER TABLE public.pagini_hero ADD CONSTRAINT pagini_hero_slug_check CHECK (
  slug IN ('acasa', 'noutati', 'pesteri', 'istorie', 'contact', 'evenimente')
);

INSERT INTO public.pagini_hero (
  slug,
  eticheta,
  titlu,
  titlu_linie2,
  titlu_sufix,
  descriere,
  cta_text,
  cta_href,
  footer_stanga,
  imagine_alt,
  meta_title,
  meta_description
) VALUES (
  'evenimente',
  'Calendar club · Oradea',
  'Evenimente',
  NULL,
  '.',
  'Ieșiri, tabere și întâlniri deschise — ce urmează la Clubul de Speologie Cristal.',
  'Vezi calendarul',
  '#calendar',
  'Pe teren și în sală',
  'Grup de speologi la intrarea unei peșteri',
  'Evenimente',
  'Evenimente și ieșiri ale Clubului de Speologie Cristal Oradea.'
)
ON CONFLICT (slug) DO NOTHING;
