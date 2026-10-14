UPDATE public.istorie_sectiune_intro
SET
  eticheta = 'Din istoria clubului',
  titlu = 'O poveste subterană',
  continut =
    '<p>De-a lungul anilor, am explorat și cartat peșteri, am documentat descoperiri și am transmis mai departe experiența noastră. Cronologia de mai jos adună o parte dintre activitățile și întâmplările din istoria clubului.</p>',
  updated_at = NOW()
WHERE id = 1;
