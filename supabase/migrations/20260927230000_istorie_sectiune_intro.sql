CREATE TABLE public.istorie_sectiune_intro (
  id smallint PRIMARY KEY CHECK (id = 1),
  eticheta text NOT NULL DEFAULT '',
  titlu text NOT NULL DEFAULT '',
  continut text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.istorie_sectiune_intro (id, eticheta, titlu, continut)
VALUES (
  1,
  'Înainte de cronologie',
  'O poveste subterană',
  '<p>Clubul Speologic Cristal din Oradea are o tradiție de explorare, documentare și formare. Mai jos găsești reperele care au marcat drumul nostru — an de an, ieșire cu ieșire.</p>'
);

ALTER TABLE public.istorie_sectiune_intro ENABLE ROW LEVEL SECURITY;

CREATE POLICY istorie_sectiune_intro_select_public
  ON public.istorie_sectiune_intro FOR SELECT USING (true);

CREATE POLICY istorie_sectiune_intro_update_admin
  ON public.istorie_sectiune_intro FOR UPDATE
  USING (public.is_admin()) WITH CHECK (public.is_admin());
