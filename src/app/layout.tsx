import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Club Speologic Cristal",
    template: "%s | Club Speologic Cristal",
  },
  description:
    "Club de speologie din Oradea. Un spațiu mai atent pentru peșterile Munților Apuseni — expediții, cartografie și teren.",
  themeColor: "#faf5f2",
  keywords: [
    "speologie",
    "peșteri",
    "Apuseni",
    "Oradea",
    "Cristal",
    "expediții",
    "outdoor",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ro"
      className={`${fraunces.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
