import dorelBorodan from "@/assets/imgs/dorel-borodan.jpg";
import gaborHalasi from "@/assets/imgs/gabor-halasi.jpg";
import initiere from "@/assets/imgs/initiere1.jpg";
import poza1 from "@/assets/imgs/poza1.jpg";
import poza2 from "@/assets/imgs/poza2.png";
import stagiu from "@/assets/imgs/stagiu.jpg";

function unsplash(id: string, width = 1600) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;
}

export const photos = {
  hero: poza1,
  heroEndPanel: poza2,
  heroCaveMouth: unsplash("1659990506443-02edbe5eca8c", 2400),
  caver: unsplash("1509812651439-b510159830c4", 2400),
  caverSilhouette: unsplash("1516472151647-6900f65d8975", 2000),
  caverFlare: unsplash("1507707161256-bbcd7fe3359e", 2000),
  caveDiver: unsplash("1704771194257-8d722d28eae4", 2000),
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
} as const;
