export type Difficulty = "usor" | "mediu" | "avansat";
export type PlaceholderTone = "navy" | "forest" | "mist" | "paper";

export type NavLink = {
  href: string;
  label: string;
};

export type FeatureItemProps = {
  title: string;
  description: string;
  icon: "smooth" | "calm" | "health";
};

export type PracticeItemProps = {
  title: string;
  description: string;
  imageSrc: string;
  imageLabel: string;
  alt: string;
};

export type DiveItemProps = {
  title: string;
  href: string;
  imageSrc: string;
  alt: string;
};

export type OutdoorBenefitProps = {
  title: string;
  description: string;
  icon: "eye" | "sun" | "sleep";
};

export type ExpeditionCardProps = {
  id: string;
  name: string;
  location: string;
  difficulty: Difficulty;
  duration: string;
  description: string;
  imageLabel: string;
  imageSrc: string;
  tone: PlaceholderTone;
};

export type StatItemProps = {
  value: number;
  suffix?: string;
  label: string;
};

export type GalleryImageProps = {
  id: string;
  label: string;
  alt: string;
  src: string;
  tone: PlaceholderTone;
};

export type TestimonialProps = {
  id: string;
  quote: string;
  name: string;
  role: string;
  date: string;
};

export type FaqItemProps = {
  title: string;
  content: string;
};
