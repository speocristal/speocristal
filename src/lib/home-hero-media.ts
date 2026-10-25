/**
 * Fișierele sunt în `assets/media` și se servesc prin `src/app/media/[file]/route.ts`
 * (cache imutabil). Schimbă `HOME_HERO_ASSET_VERSION` când înlocuiești un fișier,
 * ca browserele să nu rămână cu varianta veche.
 */
export const HOME_HERO_ASSET_VERSION = "1";

function mediaUrl(file: string) {
  return `/media/${file}?v=${HOME_HERO_ASSET_VERSION}`;
}

export const HOME_HERO_POSTER_PATH = mediaUrl("home-hero-poster.webp");
export const HOME_HERO_POSTER_MOBILE_PATH = mediaUrl("home-hero-poster-768.webp");

export const HOME_HERO_VIDEO_DESKTOP_PATH = mediaUrl("home-hero.mp4");
export const HOME_HERO_VIDEO_MOBILE_PATH = mediaUrl("home-hero-mobile.mp4");

/** Telefon → 768w; tablete/desktop → 1280w. */
export const HOME_HERO_POSTER_SRCSET = `${HOME_HERO_POSTER_MOBILE_PATH} 768w, ${HOME_HERO_POSTER_PATH} 1280w`;
export const HOME_HERO_POSTER_SIZES = "100vw";
