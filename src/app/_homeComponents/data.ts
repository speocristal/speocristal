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
      "Vrei să descoperi dacă speologia este pentru tine? Poți participa la ture dedicate începătorilor, atunci când avem ocazia, sau la stagiul anual de inițiere din luna mai.",
      "Petrece un weekend „speologic”, descoperă lumea subterană, află cum se desfășoară turele și cunoaște oamenii, valorile și direcția clubului. O primă experiență înainte să faci pasul mai departe.",
    ],
    imageSrc: photos.initiere,
    imageLabel: "Grup de inițiere la gura peșterii",
    alt: "Participanți în combinezoane roșii, cu căști, studiind o hartă la gura peșterii",
  },
  {
    title: "Explorare",
    paragraphs: [
      "Explorarea peșterilor este ceea ce ne aduce împreună și direcția în care mergem. Aici găsim sensul și motivația de a merge mai departe, de a pătrunde în necunoscut și de a ne aventura în locuri și condiții tot mai provocatoare.",
      "Inițiem oameni pentru a-i pregăti să exploreze alături de noi.",
    ],
    imageSrc: photos.stalactites,
    imageLabel: "Formațiuni de stalactite",
    alt: "Stalactite și stalagmite într-o galerie de peșteră",
  },
  {
    title: "Tabere",
    paragraphs: [
      "Taberele sunt sufletul comunității Cristal. Sunt locul în care ne întâlnim în număr mare, legăm prietenii și transformăm planurile în obiective atinse.",
      "Colaborăm, explorăm și învățăm unii de la alții, alături de speologi din toată țara. Pentru noi, tabăra înseamnă oameni, aventură și sentimentul că facem parte din ceva mai mare.",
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
    title: "Am nevoie de experiență ca să vin?",
    content:
      "Nu pentru ieșirile de inițiere. Traseele ușoare și medii sunt gândite să te învețe ritmul, echipamentul și regulile. Pentru verticală și sifoane cerem pregătire prealabilă.",
  },
  {
    title: "Ce echipament trebuie să am?",
    content:
      "La prima ieșire îți punem la dispoziție cască, frontală și echipament de bază. Haine de schimb, bocanci cu talpă bună și o atitudine calmă sunt ale tale.",
  },
  {
    title: "Sunt acțiunile potrivite pentru copii?",
    content:
      "Da, pe trasee de inițiere, cu acordul părinților și un raport clar adulți/copii. Nu coborâm în avene sau sifoane cu minori nepregătiți.",
  },
  {
    title: "Cum mă alătur unei expediții?",
    content:
      "Scrie-ne la contact sau vino la o întâlnire de club. Îți explicăm calendarul, nivelul traseelor și ce urmează ca să devii membru activ.",
  },
];
