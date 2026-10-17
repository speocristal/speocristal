-- Invitații doar de admin: profil membru, fără înregistrare publică.

ALTER TABLE public.membri
  ADD COLUMN IF NOT EXISTS nume text,
  ADD COLUMN IF NOT EXISTS prenume text,
  ADD COLUMN IF NOT EXISTS telefon text;

ALTER TABLE public.membri
  ALTER COLUMN user_id DROP NOT NULL;

UPDATE public.membri SET status = 'invited' WHERE status = 'pending';

ALTER TABLE public.membri DROP CONSTRAINT IF EXISTS membri_status_check;

ALTER TABLE public.membri
  ADD CONSTRAINT membri_status_check CHECK (
    status IN ('invited', 'approved', 'rejected', 'suspended')
  );

COMMENT ON COLUMN public.membri.nume IS 'Completat de membru la activarea contului';
COMMENT ON COLUMN public.membri.prenume IS 'Completat de membru la activarea contului';
COMMENT ON COLUMN public.membri.telefon IS 'Completat de membru la activarea contului';

DROP TRIGGER IF EXISTS on_auth_user_created_membru ON auth.users;

DROP FUNCTION IF EXISTS public.handle_auth_user_membru();

DROP FUNCTION IF EXISTS public.membru_inregistrare_permisa(text);

DROP FUNCTION IF EXISTS public.membru_inregistrare_rate_ok(text);

CREATE POLICY membri_update_own_invitation
  ON public.membri
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() AND status = 'invited')
  WITH CHECK (user_id = auth.uid() AND status = 'approved');
