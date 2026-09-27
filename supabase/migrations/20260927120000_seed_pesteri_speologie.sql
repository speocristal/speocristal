-- Date tehnice și descrieri sintetizate din speologie.org (feb. 2026).
-- Imagini: Wikimedia Commons (licențe libere), ca URL extern.

TRUNCATE TABLE public.noutati_pesteri, public.pesteri RESTART IDENTITY CASCADE;

INSERT INTO public.pesteri (
  titlu,
  slug,
  rezumat,
  locatie,
  descriere,
  imagine_coperta,
  galerie
) VALUES
(
  'Peștera Urșilor',
  'pestera-ursilor',
  'Superlativ al carstului românesc lângă Chișcău: fosile de urs de cavernă, studii paleoclimatice și peisaj subteran amenajat turistic.',
  'Chișcău, județul Bihor · Munții Bihor',
  $html$<p>Peștera Urșilor reprezintă un superlativ al carstului românesc, nu doar prin frumusețea peisajului subteran, ci și prin importanța științifică (paleontologie, paleoclimat, tafonomie) a depozitelor pe care le adăpostește.</p><p><strong>Date tehnice:</strong> dezvoltare 1.500 m · denivelare 37 m (−16 / +21) · altitudine 491 m · rocă carbonatice · clasă A · cod AP 2.169 · zonă turistică.</p><p>Importanță: paleoclimatică, prezența ursului de cavernă, biospeologie. Catalogată în lucrările de referință ale speologiei românești.</p><p>Sursă: <a href="https://www.speologie.org/pestera-ursilor" rel="noopener noreferrer">speologie.org — Peștera Urșilor</a></p>$html$,
  'https://upload.wikimedia.org/wikipedia/commons/8/89/Medvebarlang01.jpg',
  ARRAY[
    'https://upload.wikimedia.org/wikipedia/commons/2/2b/Medvebarlang02.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/3/3c/Medvebarlang03.jpg'
  ]
),
(
  'Ghețarul de la Scărișoara',
  'ghetarul-scarisoara',
  'Prima peșteră protejată prin lege în România (1938); ghețar permanent și referință paleoclimatică în Munții Bihor.',
  'Gârda de Sus, județul Alba · Munții Bihor',
  $html$<p>Ghețarul de la Scărișoara a fost pus sub protecția legii încă din 1938, fiind prima peșteră din România care beneficiază de un astfel de statut. Cavitatea adăpostește un ghețar permanent și este un reper pentru studii paleoclimatice și glaciale.</p><p><strong>Date tehnice:</strong> dezvoltare 700 m · denivelare 105 m · altitudine 1.180 m · clasă A · cod AP 2.10 · zonă turistică (clasă B).</p><p>Conexiuni documentate sau posibile cu Avenul din Șesuri și Peștera de la Pojarul Poliței. Contribuții ale Institutului de Speologie „Emil Racoviță”.</p><p>Sursă: <a href="https://www.speologie.org/pestera-ghetarul-de-la-scarisoara" rel="noopener noreferrer">speologie.org — Ghețarul de la Scărișoara</a></p>$html$,
  'https://upload.wikimedia.org/wikipedia/commons/0/07/RO_AB_Pestera_Scarisoara_%284%29.jpg',
  ARRAY[
    'https://upload.wikimedia.org/wikipedia/commons/9/9a/PesteraScarisoaraStalactite.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/f/f1/Pestera_Scarisoara_-_Sala_Biserica.jpg'
  ]
),
(
  'Peștera Meziad',
  'pestera-meziad',
  'Una dintre cele mai cunoscute cavități din Pădurea Craiului: 6 km dezvoltare, sit arheologic și explorări ale Clubului Speologic Cristal.',
  'Meziad, județul Bihor · Munții Pădurea Craiului',
  $html$<p>Peștera Meziad este una dintre cele mai cunoscute obiective speologice și turistice din România. Cavitatea naturală, de mari dimensiuni, este dezvoltată pe trei nivele de carstificare, dintre care două sunt accesibile.</p><p><strong>Date tehnice:</strong> dezvoltare 6.292 m · denivelare 98 m · altitudine 435 m · clasă B · cod AP 2.193 · sit arheologic (clasă A).</p><p>Importanță mineralogică, fosile de urs de cavernă, biospeologie. Cluburi contributoare: CS Cristal Oradea, CS „Z”, ISER Cluj.</p><p>Sursă: <a href="https://www.speologie.org/pestera-meziad" rel="noopener noreferrer">speologie.org — Peștera Meziad</a></p>$html$,
  'https://upload.wikimedia.org/wikipedia/commons/1/1d/Bihor-j.Meziad_03.jpg',
  ARRAY[]::text[]
),
(
  'Peștera Coliboaia',
  'pestera-coliboaia',
  'Sistem carstic din Valea Sighiștel, renumit pentru situl arheologic și „Galeria desenelor” — artă rupestră paleolitică.',
  'Măgura, județul Bihor · Munții Bihor',
  $html$<p>Peștera Coliboaia, în bazinul Văii Sighiștel, are importanță științifică de tip sit arheologic. Explorările moderne au evidențiat legături cu Peștera din Dealul Secăturii și descoperiri de excepție, inclusiv Galeria desenelor.</p><p><strong>Date tehnice:</strong> dezvoltare 1.500 m · denivelare 80 m (−15 / +65) · altitudine 560 m · rocă carbonatice.</p><p>Contribuții ale cluburilor Speodava, Speowest și Liliacul Arad. Faună cavernicolă diversă (troglobioți și stigobioți documentați).</p><p>Sursă: <a href="https://www.speologie.org/pestera-coliboaia" rel="noopener noreferrer">speologie.org — Peștera Coliboaia</a></p>$html$,
  'https://upload.wikimedia.org/wikipedia/commons/7/70/Coliboaia_Cave_-_1.jpg',
  ARRAY[
    'https://upload.wikimedia.org/wikipedia/commons/a/a3/Coliboaia_cave.jpg'
  ]
),
(
  'Poarta lui Ionele',
  'poarta-lui-ionele',
  'Izbuc carstic legat hidrologic de sistemul Zgurăști; portal înalt, cascade de travertin și traseu turistic amenajat.',
  'Gârda de Sus, județul Alba · Munții Bihor',
  $html$<p>Peștera Poarta lui Ionele este locul unde ies la lumină apele pierdute în ponoarele și dolinele de pe valea oarbă dintre Iapa și cătunul Mununa. Colorările cu fluoresceină au confirmat legătura cu Peștera-aven Ghețarul de sub Zgurăști, la circa 130 m distanță.</p><p>Semnalată din 1857; cercetată de P. Chappuis, R. Jeannel și Emil Racoviță (1921). Amenajare turistică realizată în 1989; administrată de Clubul Sfinx Gârda de Sus.</p><p><strong>Date tehnice:</strong> dezvoltare 386 m · denivelare 26 m · altitudine 890 m · clasă C · cod AP 2.75.</p><p>Sursă: <a href="https://www.speologie.org/pestera-poarta-lui-ionele" rel="noopener noreferrer">speologie.org — Poarta lui Ionele</a></p>$html$,
  'https://upload.wikimedia.org/wikipedia/commons/9/97/Cascadele_de_la_Poarta_lui_Ionele.JPG',
  ARRAY[]::text[]
),
(
  'Peștera de la Vadul Crișului',
  'vadu-crisului',
  'Peștera de la Cascadă din defileul Crișului Repede: 1,5 km galerii, acces pe Crișul Repede și formațiuni calcitice.',
  'Vadu Crișului, județul Bihor · Pădurea Craiului',
  $html$<p>Peștera de la Vadul Crișului (Peștera de la Cascadă) se află în defileul Crișului Repede, pe versantul stâng, în zona comunei Vadu Crișului. Este una dintre cele mai vizitate peșteri din Bihor, accesibilă cu ghid și traversare pe barcă.</p><p><strong>Date tehnice:</strong> dezvoltare 1.510 m · denivelare 39 m · altitudine 305 m · altitudine relativă ~20 m · rocă carbonatice.</p><p>Importanță mineralogică și prezența ursului de cavernă. Documentată în repertoriile speologice ale defileului Crișului Repede.</p><p>Sursă: <a href="https://www.speologie.org/pestera-de-la-vadul-crisului-pestera-de-la-cascada" rel="noopener noreferrer">speologie.org — Vadul Crișului</a></p>$html$,
  'https://upload.wikimedia.org/wikipedia/commons/6/61/Pestera_Vadul_Crisului_Bihor_-_panoramio.jpg',
  ARRAY[
    'https://upload.wikimedia.org/wikipedia/commons/9/98/Spre_pe%C8%99tera_Vadu_Cri%C8%99ului.jpg'
  ]
),
(
  'Peștera din Peretele Dârninii',
  'peretele-darninii',
  'Cavitate de clasă A din Valea Albacului, cu peste 5,6 km dezvoltare și urme de urs de cavernă.',
  'Mărișești (Valea Albacului), județul Alba · Munții Bihor',
  $html$<p>Situată în versantul drept al Văii Albacului, puțin în aval de „La Fleiu”, Peștera din Peretele Dârninii este una dintre cele mai dezvoltate cavități din bazinul Arieșului Mare.</p><p><strong>Date tehnice:</strong> dezvoltare 5.645 m · denivelare 112 m · altitudine 1.220 m · altitudine relativă ~30 m · litologie: calcare și dolomite triasice · clasă A · cod AP 2.76.</p><p>Importanță mineralogică și prezența ursului de cavernă. Cartografiată în Atlasul peșterilor din Munții Apuseni (bazinul Arieșului Mare).</p><p>Sursă: <a href="https://www.speologie.org/pestera-din-peretele-darninii" rel="noopener noreferrer">speologie.org — Peretele Dârninii</a></p>$html$,
  'https://upload.wikimedia.org/wikipedia/commons/8/8e/Medvebarlang04.jpg',
  ARRAY[]::text[]
),
(
  'Peștera de la Hoanca Apei',
  'hoanca-apei',
  'Peșteră activă din Gârda Seacă, cu izbuc permanent, fosile de urs și faună cavernicolă documentată.',
  'Gârda de Sus, județul Alba · Munții Bihor',
  $html$<p>Peștera de la Hoanca Apei se află în bazinul Văii Gârda Seacă, pe versantul stâng, cu altitudine relativă de circa 15 m. Explorată sistematic de echipe din Oradea și București încă din anii 1980.</p><p><strong>Date tehnice:</strong> dezvoltare 1.839 m · denivelare 88 m (−13 / +75) · altitudine 815 m · clasă A · cod AP 2.68.</p><p>Importanță mineralogică, paleontologică (urs de cavernă) și biospeologică — inclusiv troglobioți descriși în literatura de specialitate.</p><p>Sursă: <a href="https://www.speologie.org/pestera-de-la-hoanca-apei" rel="noopener noreferrer">speologie.org — Hoanca Apei</a></p>$html$,
  'https://upload.wikimedia.org/wikipedia/commons/b/bb/Medvebarlang05.jpg',
  ARRAY[]::text[]
),
(
  'Peștera–Aven din Fața Bălăcenii',
  'fata-balacenii',
  'Cavitate din bazinul Gârdișoarei, explorată de CS „Z” Oradea; aven și galerii în calcarele Bihorului.',
  'Gârda de Sus, județul Alba · Munții Bihor',
  $html$<p>Peștera–Aven din Fața Bălăcenii este situată la circa 500 m nord-est de Izbucul Gura Apei, în bazinul Văii Gârdișoarei. Explorări documentate de Paul Damm, M. Giurgiu (1986) și echipe asociate.</p><p><strong>Date tehnice:</strong> dezvoltare 585 m · denivelare 33 m · altitudine 1.050 m · rocă carbonatice.</p><p>Contact speologic: CS „Z” Oradea. Prezentată în Atlasul peșterilor din Munții Apuseni (bazinul Arieșului Mare), pag. 32–33.</p><p>Sursă: <a href="https://www.speologie.org/pestera-aven-din-fata-balacenii" rel="noopener noreferrer">speologie.org — Fața Bălăcenii</a></p>$html$,
  'https://upload.wikimedia.org/wikipedia/commons/8/84/Medvebarlang06.jpg',
  ARRAY[]::text[]
),
(
  'Peștera Roșie',
  'pestera-rosie',
  'Abri de mari dimensiuni în defileul Crișului Repede, vizavi de cabana „Peștera”, ușor accesibil de pe traseul din vale.',
  'Vadu Crișului, județul Bihor · Pădurea Craiului',
  $html$<p>Peștera Roșie este situată în defileul Crișului Repede, vizavi de cabana „Peștera”, comuna Vadu Crișului. Golul subteran, dezvoltat în calcare barremiene, reprezintă un abri de mari dimensiuni (circa 4 m înălțime și 16 m lățime), format sub acțiunea apelor de infiltrație.</p><p>Din sala de la intrare pornește o galerie scundă, descendentă, care se înfundă după circa 14 m.</p><p><strong>Date tehnice:</strong> dezvoltare 25 m · denivelare 1 m · altitudine 420 m · altitudine relativă ~135 m.</p><p>Sursă: <a href="https://www.speologie.org/pestera-rosie" rel="noopener noreferrer">speologie.org — Peștera Roșie</a></p>$html$,
  'https://upload.wikimedia.org/wikipedia/commons/8/86/Pestera_Vadul_Crisului%2CBihor_-_panoramio.jpg',
  ARRAY[]::text[]
);

COMMENT ON TABLE public.pesteri IS 'Peșteri documentate pe site (seed speologie.org + Commons)';
