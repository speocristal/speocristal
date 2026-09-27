CREATE TABLE public.contact_setari (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  email_public text NOT NULL DEFAULT 'speocristal@gmail.com',
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.contact_setari (id, email_public)
VALUES (1, 'speocristal@gmail.com')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE public.contact_persoane (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nume text NOT NULL,
  telefon text NOT NULL,
  ordine integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.contact_persoane (nume, telefon, ordine)
VALUES
  ('Răzvan Dumbravă', '2764782153723', 1),
  ('Gal Daniel', '73256467532', 2);

ALTER TABLE public.contact_setari ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_persoane ENABLE ROW LEVEL SECURITY;

CREATE POLICY contact_setari_select_public
  ON public.contact_setari FOR SELECT USING (true);

CREATE POLICY contact_setari_update_admin
  ON public.contact_setari FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY contact_persoane_select_public
  ON public.contact_persoane FOR SELECT USING (true);

CREATE POLICY contact_persoane_insert_admin
  ON public.contact_persoane FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY contact_persoane_update_admin
  ON public.contact_persoane FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY contact_persoane_delete_admin
  ON public.contact_persoane FOR DELETE
  USING (public.is_admin());
