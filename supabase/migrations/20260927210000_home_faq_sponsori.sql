CREATE TABLE public.home_faq (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  intrebare text NOT NULL,
  raspuns text NOT NULL,
  ordine integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.home_sponsori (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nume text NOT NULL,
  url text,
  logo_url text,
  ordine integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.home_faq (intrebare, raspuns, ordine)
VALUES
  (
    'Am nevoie de experiență ca să vin?',
    'Nu pentru ieșirile de inițiere. Traseele ușoare și medii sunt gândite să te învețe ritmul, echipamentul și regulile. Pentru verticală și sifoane cerem pregătire prealabilă.',
    1
  ),
  (
    'Ce echipament trebuie să am?',
    'La prima ieșire îți punem la dispoziție cască, frontală și echipament de bază. Haine de schimb, bocanci cu talpă bună și o atitudine calmă sunt ale tale.',
    2
  ),
  (
    'Sunt acțiunile potrivite pentru copii?',
    'Da, pe trasee de inițiere, cu acordul părinților și un raport clar adulți/copii. Nu coborâm în avene sau sifoane cu minori nepregătiți.',
    3
  ),
  (
    'Cum mă alătur unei expediții?',
    'Scrie-ne la contact sau vino la o întâlnire de club. Îți explicăm calendarul, nivelul traseelor și ce urmează ca să devii membru activ.',
    4
  );

INSERT INTO public.home_sponsori (nume, url, ordine)
VALUES
  ('NORDURA', 'https://example.com/?partner=nordura', 1),
  ('cavora', 'https://example.com/?partner=cavora', 2),
  ('LUMA', 'https://example.com/?partner=luma', 3),
  ('ALTERRA', 'https://example.com/?partner=alterra', 4),
  ('RIVORA', 'https://example.com/?partner=rivora', 5),
  ('PUNCT', 'https://example.com/?partner=punct', 6);

ALTER TABLE public.home_faq ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_sponsori ENABLE ROW LEVEL SECURITY;

CREATE POLICY home_faq_select_public ON public.home_faq FOR SELECT USING (true);
CREATE POLICY home_faq_insert_admin ON public.home_faq FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY home_faq_update_admin ON public.home_faq FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY home_faq_delete_admin ON public.home_faq FOR DELETE USING (public.is_admin());

CREATE POLICY home_sponsori_select_public ON public.home_sponsori FOR SELECT USING (true);
CREATE POLICY home_sponsori_insert_admin ON public.home_sponsori FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY home_sponsori_update_admin ON public.home_sponsori FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY home_sponsori_delete_admin ON public.home_sponsori FOR DELETE USING (public.is_admin());
