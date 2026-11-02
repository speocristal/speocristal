import type { StaticImageData } from "next/image";

export type Difficulty = "usor" | "mediu" | "avansat";
export type PlaceholderTone = "navy" | "forest" | "mist" | "paper";

export type NavLink = {
  href: string;
  label: string;
};

export type FeatureItemProps = {
  title: string;
  description: string;
};

export type PracticeItemProps = {
  title: string;
  paragraphs: string[];
  imageSrc: string | StaticImageData;
  imageLabel: string;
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
  alt: string;
  src: string | StaticImageData;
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
