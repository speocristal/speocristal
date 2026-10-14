import type {
  ExpeditionCardProps,
  FaqItemProps,
  FeatureItemProps,
  GalleryImageProps,
  NavLink,
  OutdoorBenefitProps,
  PracticeItemProps,
  StatItemProps,
  TestimonialProps,
} from "./types";
import { photos } from "./photos";

export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Acasă" },
  { href: "/pesteri", label: "Peșteri" },
  { href: "/istorie", label: "Despre noi" },
  { href: "/noutati", label: "Noutăți" },
  { href: "/contact", label: "Contact" },
];

export const FEATURES: FeatureItemProps[] = [
  {
    title: "Explorează.",
    description:
      "Ieși din traseele obișnuite. Intră în necunoscut și ajungi în locuri în care puțini ajung — în siguranță.",
  },
  {
    title: "Descoperă.",
    description:
      "Privește lumea dintr-o perspectivă nouă. Descoperă o pasiune care îți hrănește curiozitatea și dorința de aventură.",
  },
  {
    title: "Învață.",
    description:
      "Dobândește experiență, cunoștințe și abilități pentru explorare. Află mai multe despre tine și despre lumea care te înconjoară.",
  },
];

export const PRACTICES: PracticeItemProps[] = [
  {
    title: "Inițiere",
    paragraphs: [
      "Vrei să vezi dacă speologia ți se potrivește? Poți participa la turele pentru începători, organizate ocazional, sau la stagiul anual de inițiere din luna mai. Înveți lucrurile de bază alături de speologi cu experiență.",
    ],
    imageSrc: photos.initiere,
    imageLabel: "Grup de inițiere la gura peșterii",
    alt: "Participanți în combinezoane roșii, cu căști, studiind o hartă la gura peșterii",
  },
  {
    title: "Explorare",
    paragraphs: [
      "Explorarea peșterilor este principala activitate a clubului și motivul pentru care ne adunăm. Căutăm peșteri sau galerii noi, cartăm și documentăm descoperirile pentru a înțelege mai bine lumea subterană.",
    ],
    imageSrc: photos.stalactites,
    imageLabel: "Formațiuni de stalactite",
    alt: "Stalactite și stalagmite într-o galerie de peșteră",
  },
  {
    title: "Tabere",
    paragraphs: [
      "Taberele sunt sufletul comunității Cristal și cea mai productivă formă de activitate a clubului. Ne întâlnim în număr mare, legăm prietenii și transformăm planurile în rezultate. Alături de noi vin prieteni din alte cluburi și speologi de top, care contribuie prin experiența lor la reușita explorărilor.",
    ],
    imageSrc: photos.caverFlare,
    imageLabel: "Speolog cu lumină în galerie",
    alt: "Persoană cu o flacără, stând în gura unei peșteri",
  },
];

export const OUTDOOR_BENEFITS: OutdoorBenefitProps[] = [
  {
    icon: "eye",
    title: "Fără oboseală de ecran",
    description: "Terenul nu pâlpâie. Ochii se odihnesc pe calcar, mușchi și cer.",
  },
  {
    icon: "sun",
    title: "Soarele ca lumină",
    description: "Citit pe hartă în plină zi, fără reflexii care te scot din ritm.",
  },
  {
    icon: "sleep",
    title: "În ritm cu ziua",
    description: "Ieșim dimineața, revenim înainte de noapte. Somnul rămâne somn.",
  },
];

export const EXPEDITIONS: ExpeditionCardProps[] = [
  {
    id: "vadu-crisului",
    name: "Peștera de la Vadu Crișului",
    location: "Defileul Crișului Repede",
    difficulty: "mediu",
    duration: "4–6 ore",
    description:
      "Galerii active, lacuri și formațiuni clasice — un traseu-școală pentru ritmul subteran.",
    imageLabel: "Lac subteran în galerie de peșteră",
    imageSrc: photos.cavePool,
    tone: "mist",
  },
  {
    id: "meziad",
    name: "Peștera Meziad",
    location: "Pădurea Craiului",
    difficulty: "usor",
    duration: "2–3 ore",
    description:
      "Intrare monumentală și săli spațioase, potrivită pentru prima întâlnire cu lumea de sub munte.",
    imageLabel: "Intrare de peșteră în versant de munte",
    imageSrc: photos.caveEntrance,
    tone: "paper",
  },
  {
    id: "ciur-ponor",
    name: "Sistemul Ciur–Toplița",
    location: "Valea Roșia",
    difficulty: "avansat",
    duration: "8–12 ore",
    description:
      "Traversare hidrologică cu sifoane și pasaje tehnice. Doar pentru echipe antrenate.",
    imageLabel: "Coloane și stalagmite luminate",
    imageSrc: photos.caveFormations,
    tone: "forest",
  },
  {
    id: "coliboaia",
    name: "Peștera Coliboaia",
    location: "Valea Sighiștelului",
    difficulty: "mediu",
    duration: "5–7 ore",
    description:
      "Galerii de canion, nămol și istorie: explorare legată de respectul pentru patrimoniu.",
    imageLabel: "Interior de peșteră cu stalactite luminate",
    imageSrc: photos.caveLit,
    tone: "mist",
  },
  {
    id: "secatura",
    name: "Avenul din Dealul Secătura",
    location: "Platoul Vașcău",
    difficulty: "avansat",
    duration: "6–9 ore",
    description:
      "Coborâre pe coardă și atmosferă de abis. Expediție de verticală, cu protocol clar.",
    imageLabel: "Speolog cu lumină în galerie",
    imageSrc: photos.caverFlare,
    tone: "paper",
  },
  {
    id: "cetatile",
    name: "Cetățile Ponorului",
    location: "Munții Apuseni",
    difficulty: "mediu",
    duration: "1 zi",
    description:
      "Un amfiteatru de stâncă, ponoare și pădure — speologie de suprafață, cu gust de expediție.",
    imageLabel: "Gura peșterii, deschisă spre apă și vegetație",
    imageSrc: photos.caveForestRiver,
    tone: "forest",
  },
];

export const STATS: StatItemProps[] = [
  { value: 150, suffix: "+", label: "peșteri explorate" },
  { value: 45, suffix: "", label: "ani de activitate" },
  { value: 80, suffix: "+", label: "membri activi" },
];

export const GALLERY: GalleryImageProps[] = [
  {
    id: "g1",
    src: photos.heroCaveMouth,
    tone: "forest",
    label: "Priveliște spre pădure din gura peșterii",
    alt: "Priveliște spre o pădure, văzută din interiorul unei peșteri",
  },
  {
    id: "g2",
    src: photos.stalactites,
    tone: "mist",
    label: "Stalactite în galerie luminată",
    alt: "Formațiuni de stalactite într-o peșteră",
  },
  {
    id: "g3",
    src: photos.caverSilhouette,
    tone: "navy",
    label: "Speolog la lumina gurii peșterii",
    alt: "Persoană siluetă într-o peșteră, cu lumina zilei pe stâncă",
  },
  {
    id: "g4",
    src: photos.caverFlare,
    tone: "forest",
    label: "Explorare cu lumină în galerie",
    alt: "Speolog cu o flacără, stând în gura unei peșteri",
  },
  {
    id: "g5",
    src: photos.caver,
    tone: "forest",
    label: "Speologă între stalactite",
    alt: "Speologă într-o galerie cu stalactite, cu rucsac de teren",
  },
  {
    id: "g6",
    src: photos.caveFormations,
    tone: "mist",
    label: "Coloane de calcar",
    alt: "Stalagmite și coloane luminate într-o sală de peșteră",
  },
  {
    id: "g7",
    src: photos.caveEntrance,
    tone: "paper",
    label: "Intrare în versant",
    alt: "Intrare de peșteră în stâncă de gresie",
  },
  {
    id: "g8",
    src: photos.caveForestRiver,
    tone: "forest",
    label: "Gură de peșteră spre râu",
    alt: "Deschidere de peșteră cu vedere spre râu și vegetație",
  },
  {
    id: "g9",
    src: photos.cavePool,
    tone: "mist",
    label: "Lac subteran",
    alt: "Lac subteran, cu stalactite deasupra apei",
  },
];

export const TESTIMONIALS: TestimonialProps[] = [
  {
    id: "t1",
    quote:
      "E singurul club cu care m-aș simți în largul meu să-mi iau copiii pe un traseu de inițiere.",
    name: "Ana Popescu",
    role: "Participantă, tabără de vară",
    date: "23 mai · 2024",
  },
  {
    id: "t2",
    quote:
      "Cristal înțelege: un club care aduce simplitatea înapoi în viața de teren. Fără zgomot, fără grabă.",
    name: "Mihai Ionescu",
    role: "Membru nou",
    date: "23 mai · 2024",
  },
  {
    id: "t3",
    quote:
      "Nu te scaldă în notificări și nici în bravură. E rapid când trebuie, frumos ca o barcă mică bine ținută.",
    name: "Elena Radu",
    role: "Ghid invitat",
    date: "22 mai · 2024",
  },
  {
    id: "t4",
    quote:
      "Nu există loc mai bun acum pentru lectură de teren, arhive, cerul de noapte, hărți și scrisul lent de după ieșire.",
    name: "Ioan Mureșan",
    role: "Cartograf",
    date: "23 mai · 2024",
  },
];

export const FAQ_ITEMS: FaqItemProps[] = [
  {
    title: "Pot veni dacă nu am experiență?",
    content:
      "Da, poți începe fără experiență, în turele dedicate începătorilor sau la stagiul de inițiere. Ne spui că este prima ta ieșire, iar noi îți explicăm ce presupune și alegem împreună o activitate potrivită. Pentru explorările mai dificile, pregătirea se construiește treptat.",
  },
  {
    title: "Ce echipament trebuie să am?",
    content:
      "Echipamentul de bază include o salopetă, o cască cu sursă de lumină electrică și cizme de cauciuc sau bocanci, în funcție de tură. Înainte de plecare îți spunem exact ce trebuie să aduci și dacă este nevoie de echipament suplimentar. Vorbește cu noi înainte să cumperi ceva, ca să alegi lucruri potrivite.",
  },
  {
    title: "Pot participa și copiii?",
    content:
      "Participarea copiilor se discută pentru fiecare activitate, în funcție de vârstă, dificultate și condițiile de însoțire. Scrie-ne înainte, spune-ne vârsta copilului și îți putem spune ce activități sunt potrivite și în ce condiții poate participa.",
  },
  {
    title: "Cum pot deveni membru al clubului?",
    content:
      "Primul pas este să ne cunoaștem. În fiecare joi ne adunăm, discutăm și pregătim următoarele explorări. Scrie-ne sau sună-ne dacă vrei să vii la o întâlnire. Îți povestim despre activitatea clubului și îți explicăm pașii pentru înscriere. Ne poți contacta în orice perioadă a anului.",
  },
  {
    title: "Cum pot participa la o tură?",
    content:
      "Pentru a participa la turele noastre, trebuie să fii membru al clubului. Scrie-ne sau sună-ne ca să ne cunoaștem și să îți explicăm pașii pentru înscriere. Îți spunem ce ieșiri pregătim și care sunt potrivite pentru experiența ta. Înainte de plecare discutăm despre traseu, echipament, transport și celelalte detalii.",
  },
  {
    title: "Trebuie să am o condiție fizică foarte bună?",
    content:
      "Pentru început, contează să alegem o tură potrivită pregătirii tale. Unele ieșiri presupun un efort moderat, altele cer rezistență și experiență. Spune-ne cum te descurci la mers pe teren și dacă ai limitări care pot influența participarea, ca să discutăm ce ți se potrivește.",
  },
  {
    title: "Pot veni dacă nu cunosc pe nimeni din club?",
    content:
      "Da. Nu trebuie să cunoști deja pe cineva ca să ne scrii sau să vii să ne întâlnești. Spune-ne că vrei să ne cunoști și te așteptăm la una dintre întâlnirile clubului. De aici încep multe dintre prieteniile noastre.",
  },
  {
    title: "Pot împrumuta echipament de la club?",
    content:
      "Discutăm înainte de fiecare activitate ce echipament îți trebuie și ce poate pune clubul la dispoziție. Posibilitatea de împrumut depinde de echipamentul disponibil și de numărul participanților. Confirmă cu noi înainte de tură ce primești și ce trebuie să aduci.",
  },
  {
    title: "Cât durează o tură și cum ajungem la peșteră?",
    content:
      "Depinde de loc, de drumul până la intrare și de obiectivul turei. Unele ieșiri ocupă câteva ore, altele o zi întreagă sau mai multe zile. Înainte de plecare stabilim transportul, locul de întâlnire și durata estimată, ca să îți poți organiza timpul.",
  },
  {
    title: "Ce costuri presupune participarea?",
    content:
      "Costurile diferă de la o activitate la alta și pot include transportul, cazarea sau alte cheltuieli comune. Pentru stagiile de formare și tabere îți comunicăm separat condițiile de participare. Discutăm toate aceste lucruri înainte să te hotărăști.",
  },
  {
    title: "Când organizați următorul stagiu de inițiere?",
    content:
      "Stagiul anual de inițiere are loc în luna mai. Anunțăm din timp perioada, programul și condițiile de participare pe site și pe paginile clubului. Ne poți scrie și înainte de publicarea anunțului, dacă vrei să afli mai multe.",
  },
  {
    title: "Pot participa la o tură înainte să devin membru?",
    content:
      "Turele clubului sunt dedicate membrilor. Înainte să te înscrii, poți veni la întâlnirile noastre de joi, să ne cunoști și să afli ce presupun activitățile. Scrie-ne sau sună-ne și îți explicăm pașii pentru a te alătura clubului.",
  },
  {
    title: "Ce presupune să fii membru al clubului?",
    content:
      "Ai alături o echipă cu care să explorezi, să înveți și să legi prietenii. Ai acces la echipamentul colectiv al clubului, iar pentru activitățile pe care le organizăm ne ocupăm de avizele și autorizațiile necesare. Cristal este membru al Federației Române de Speologie. Prin club poți cunoaște speologi din alte cluburi și poți participa la stagii, tabere și alte activități naționale și internaționale. Să fii membru înseamnă și să contribui la viața clubului, să ai grijă de colegi și să protejezi peșterile și locurile în care mergem. La înscriere discutăm despre cotizație și responsabilitățile fiecăruia.",
  },
  {
    title: "Pot veni dacă mi-e teamă de întuneric, înălțime sau spații înguste?",
    content:
      "Mulți dintre colegii noștri au început cu astfel de temeri și le-au depășit în timp, prin experiență și cu sprijinul echipei. Spune-ne ce te neliniștește, ca să alegem o activitate potrivită pentru început. Avansăm treptat, fără presiunea de a face ceva pentru care nu te simți pregătit.",
  },
  {
    title: "Cum pot ajuta clubul dacă nu particip la explorări?",
    content:
      "Poți contribui prin sprijin financiar, echipamente, materiale sau prin timpul și priceperea ta. Și tu ai un loc în echipa noastră, de acasă sau din birou. Scrie-ne și vedem împreună cum ne poți ajuta să explorăm și să protejăm peșterile.",
  },
];
