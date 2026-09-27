CREATE TABLE public.contact_messages (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  nume text NOT NULL,
  email text NOT NULL,
  mesaj text NOT NULL,
  email_sent_at timestamptz,
  email_error text
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE public.contact_messages IS
  'Mesaje din formularul public de contact; acces doar service role / admin viitor.';
