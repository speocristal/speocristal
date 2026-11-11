import dorelBorodan from "@/assets/imgs/dorel-borodan.jpg";
import gaborHalasi from "@/assets/imgs/gabor-halasi.jpg";
import initiere from "@/assets/imgs/initiere1.jpg";
import poza1 from "@/assets/imgs/poza1.jpg";
import poza2 from "@/assets/imgs/poza2.webp";
import stagiu from "@/assets/imgs/stagiu.jpg";
import tabere from "@/assets/imgs/tabere.jpg";
import explorare from "@/assets/imgs/explorare.webp";
import galerie1 from "@/assets/imgs/galerie-1.webp";
import galerie2 from "@/assets/imgs/galerie-2.webp";
import galerie3 from "@/assets/imgs/galerie-3.webp";
import galerie4 from "@/assets/imgs/galerie-4.webp";
import galerie5 from "@/assets/imgs/galerie-5.webp";
import galerie6 from "@/assets/imgs/galerie-6.webp";
import galerie7 from "@/assets/imgs/galerie-7.webp";
import contactHero from "@/assets/imgs/contact-hero.webp";
import pesteriHero from "@/assets/imgs/pesteri-hero.webp";

/** Lățime potrivită pentru next/image — evită descărcarea surselor Unsplash la 2400px+. */
function unsplash(id: string, width = 1400) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=75`;
}

export const photos = {
  hero: poza1,
  heroEndPanel: poza2,
  heroCaveMouth: unsplash("1659990506443-02edbe5eca8c", 1600),
  caver: unsplash("1509812651439-b510159830c4", 1600),
  caverSilhouette: unsplash("1516472151647-6900f65d8975", 1400),
  caverFlare: unsplash("1507707161256-bbcd7fe3359e", 1400),
  caveDiver: unsplash("1704771194257-8d722d28eae4", 1400),
  caveEntrance: unsplash("1714829732325-e0a0992cc936"),
  caveForestRiver: unsplash("1667759866418-133ad05eb6ee"),
  stalactites: unsplash("1768189870334-14f3277f6187"),
  caveLit: unsplash("1768189870368-2d978a4bca92"),
  caveDim: unsplash("1768189869026-e1ed7a4093b0"),
  caveFormations: unsplash("1774849951056-b8f96100a0dc"),
  caveCeiling: unsplash("1766949205370-34936fbe672b"),
  cavePool: unsplash("1759064094900-92675d259c47"),
  gaborHalasi,
  dorelBorodan,
  initiere,
  stagiu,
  tabere,
  explorare,
  galerie1,
  galerie2,
  galerie3,
  galerie4,
  galerie5,
  galerie6,
  galerie7,
  contactHero,
  pesteriHero,
} as const;
