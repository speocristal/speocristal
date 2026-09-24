-- Create noutati table for news/updates
CREATE TABLE IF NOT EXISTS public.noutati (
  id SERIAL PRIMARY KEY,
  titlu TEXT NOT NULL,
  descriere TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Add RLS policies
ALTER TABLE public.noutati ENABLE ROW LEVEL SECURITY;

-- Anyone can read noutati
CREATE POLICY "Anyone can read noutati"
  ON public.noutati
  FOR SELECT
  USING (true);

-- Only admins can insert
CREATE POLICY "Admins can insert noutati"
  ON public.noutati
  FOR INSERT
  WITH CHECK (public.is_admin());

-- Only admins can update
CREATE POLICY "Admins can update noutati"
  ON public.noutati
  FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Only admins can delete
CREATE POLICY "Admins can delete noutati"
  ON public.noutati
  FOR DELETE
  USING (public.is_admin());

-- Create trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_noutati_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_noutati_updated_at_trigger
  BEFORE UPDATE ON public.noutati
  FOR EACH ROW
  EXECUTE FUNCTION public.update_noutati_updated_at();

-- Add comment
COMMENT ON TABLE public.noutati IS 'Noutăți și actualizări publicate pe site';
