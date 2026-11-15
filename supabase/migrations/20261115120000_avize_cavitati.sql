-- Registru avize cavități (doar administratori)
CREATE TABLE IF NOT EXISTS public.avize_cavitati (
  id SERIAL PRIMARY KEY,
  ordine INTEGER NOT NULL DEFAULT 0,
  denumire_cavitate TEXT NOT NULL,
  nr_inventar TEXT NOT NULL,
  aria_naturala_protejata TEXT NOT NULL,
  nr_intrari INTEGER NOT NULL CHECK (nr_intrari >= 0),
  nr_pers INTEGER NOT NULL CHECK (nr_pers > 0),
  intrari_ramase INTEGER NOT NULL CHECK (intrari_ramase >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  CONSTRAINT avize_cavitati_intrari_ramase_le_nr
    CHECK (intrari_ramase <= nr_intrari)
);

CREATE INDEX IF NOT EXISTS avize_cavitati_ordine_idx ON public.avize_cavitati (ordine, id);

ALTER TABLE public.avize_cavitati ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Administrators read avize_cavitati"
  ON public.avize_cavitati
  FOR SELECT
  TO authenticated
  USING (public.is_administrator());

CREATE POLICY "Administrators insert avize_cavitati"
  ON public.avize_cavitati
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_administrator());

CREATE POLICY "Administrators update avize_cavitati"
  ON public.avize_cavitati
  FOR UPDATE
  TO authenticated
  USING (public.is_administrator())
  WITH CHECK (public.is_administrator());

CREATE POLICY "Administrators delete avize_cavitati"
  ON public.avize_cavitati
  FOR DELETE
  TO authenticated
  USING (public.is_administrator());

CREATE OR REPLACE FUNCTION public.update_avize_cavitati_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_avize_cavitati_updated_at_trigger ON public.avize_cavitati;
CREATE TRIGGER update_avize_cavitati_updated_at_trigger
  BEFORE UPDATE ON public.avize_cavitati
  FOR EACH ROW
  EXECUTE FUNCTION public.update_avize_cavitati_updated_at();

COMMENT ON TABLE public.avize_cavitati IS 'Registru intern avize pe cavități (administratori)';
COMMENT ON COLUMN public.avize_cavitati.intrari_ramase IS 'Intrări neconsumate din aviz; la creare = nr_intrari';

INSERT INTO public.avize_cavitati (
  ordine,
  denumire_cavitate,
  nr_inventar,
  aria_naturala_protejata,
  nr_intrari,
  nr_pers,
  intrari_ramase
) VALUES
  (1, 'Sistemul Deversor (P cu Tirbușon – Av. cu Buștean)', '3442/ Fără număr', 'Parcul Natural Apuseni', 2, 8, 2),
  (2, 'Avenul de la Fața Răchitei', '3441/3', 'Parcul Natural Apuseni', 2, 8, 2),
  (3, 'Peștera Gruieț', '3703/1', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 4, 8, 4),
  (4, 'Peștera Bătrânului', '3711/8', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 4, 8, 4),
  (5, 'Peștera Gălășeni', '3727/5', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 2, 8, 2),
  (6, 'Peștera Doboș', '3704/19', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 4, 8, 4),
  (7, 'Peștera Moanei', '3724/2', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 2, 8, 2),
  (8, 'Peștera Lesiana', '3724/3', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 2, 8, 2),
  (9, 'Avenul Stanul Foncii', '3703/9', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 1, 8, 1),
  (10, 'Peștera Ciur Ponor', '3704/1', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 7, 8, 7),
  (11, 'Peștera Șura Mare', '2064/18', 'P.N. Grădiștea Muncelului – Cioclovina', 3, 5, 3),
  (12, 'Peștera din Hârtopul Bonchii', '3703/2', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 2, 8, 2),
  (13, 'Peștera de la Izvorul lui Gabor', '3708/22', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 2, 8, 2),
  (14, 'Peștera Ferice', '3439/1', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 2, 8, 2),
  (15, 'Peștera cu Ferigi din Ponorul Runcşor', '3704/?', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 2, 8, 2),
  (16, 'Peștera Ponoraş', '3712/13', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 1, 8, 1),
  (17, 'Peștera cu Apă de la Bulz', '3721/4', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 1, 8, 1),
  (18, 'Peștera cu Cristale din Galeria TCH', '3720/190', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 3, 6, 3),
  (19, 'Peștera Craiului', '3702/27', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 2, 8, 2),
  (20, 'Sistemul Ponorici – Cioclovina cu Apă', '2063/7', 'P.N. Grădiștea Muncelului – Cioclovina', 2, 6, 2),
  (21, 'Avenul Acoperit', '3443/25', 'Parcul Natural Apuseni', 2, 5, 2),
  (22, 'Rețeaua Lumea Pierduta', '3443/22', 'Parcul Natural Apuseni', 2, 5, 2),
  (23, 'Avenul Bătrâna', '3446/1', 'Parcul Natural Apuseni', 2, 5, 2),
  (24, 'Peștera de sub Zgurăști', '3403/92', 'Parcul Natural Apuseni', 3, 6, 3),
  (25, 'Peștera Vântului', '3726/37', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 4, 6, 4),
  (26, 'Peștera Ponoraș', '3712/13', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 4, 6, 4),
  (27, 'Peștera Izbandis', '3726/46', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 2, 8, 2),
  (28, 'Avenul Borțig', '3441/29', 'Parcul Natural Apuseni', 2, 8, 2),
  (29, 'Peștera lui Epuran', '2136/1', 'RONPA0931 Geoparcul Platoul Mehedinți', 2, 8, 2),
  (30, 'Peștera din Pârâul Orbului', '3405/3', 'Parcul Natural Apuseni', 2, 8, 2),
  (31, 'Peștera din Pârâul Hodobanei', '3406/44', 'Parcul Natural Apuseni', 2, 8, 2),
  (32, 'Peștera Drăcoaia', '3425/56', 'Parcul Natural Apuseni', 2, 8, 2),
  (33, 'Posistaul lui Fanea Babii', '3702/8', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 2, 8, 2),
  (34, 'Avenul de la Betfia', '3728/2', 'ROSCI0008 Betfia', 2, 8, 2),
  (35, 'Peștera Osoi', '3708/2', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 5, 6, 5),
  (36, 'Peștera Meziad', '3700/1', 'ROSCI0062 D. Crișului Repede Pădurea Craiului', 3, 8, 3),
  (37, 'Peștera Coiba Mare', '3404/16', 'Parcul Natural Apuseni', 2, 8, 2),
  (38, 'Peștera Măgura', '3425/20', 'Parcul Natural Apuseni', 2, 8, 2),
  (39, 'Peștera Corbasca', '3425/107', 'Parcul Natural Apuseni', 2, 8, 2),
  (40, 'Peștera Pișolca', '3425/45', 'Parcul Natural Apuseni', 2, 8, 2),
  (41, 'Peștera Albă', '3425/34', 'Parcul Natural Apuseni', 2, 8, 2);