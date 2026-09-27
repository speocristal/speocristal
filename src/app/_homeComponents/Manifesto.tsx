import Link from "next/link";
import Image from "next/image";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { photos } from "./photos";

export function Manifesto() {
  return (
    <section id="despre" className="scroll-mt-10 bg-[#f5f3ed] px-5 py-24 text-[#282d23] sm:px-8 sm:py-32 lg:px-12" aria-labelledby="manifest-heading">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-7 lg:grid-cols-[1.15fr_.85fr] lg:items-end lg:gap-16">
          <div data-home-reveal><p className="mb-5 text-xs font-bold uppercase tracking-[.23em] text-[#777f57]">01 / Cine suntem</p><h2 id="manifest-heading" className="max-w-[14ch] text-5xl font-semibold leading-[.98] tracking-[-.065em] sm:text-7xl lg:text-[5.6rem]">Nu privim muntele doar de la suprafață<span className="text-[#a3aa76]">.</span></h2></div>
          <div data-home-reveal className="max-w-lg pb-2"><p className="text-lg leading-8 text-[#5a6154]">Suntem un club de speologie din Oradea. Ne adună dorința de a explora, de a înțelege lumea subterană și de a împărtăși experiența cu cei care vor să înceapă.</p><Link href="/istorie" className="mt-7 inline-flex items-center gap-3 border-b border-[#68734e] pb-2 text-sm font-bold text-[#394329] transition hover:gap-5">Povestea clubului <span aria-hidden>↗</span></Link></div>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-12 sm:gap-5 lg:mt-20">
          <div data-home-reveal="photo" className="relative min-h-[340px] overflow-hidden rounded-[1.75rem] sm:col-span-5 sm:min-h-[470px]"><PlaceholderImage src={photos.initiere} tone="forest" alt="Participanți la o ieșire de inițiere în speologie" className="absolute inset-0 size-full" sizes="(min-width: 640px) 40vw, 100vw" /><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-6 text-white"><span className="text-xs font-semibold uppercase tracking-[.18em]">Învățăm împreună</span></div></div>
          <div className="grid gap-4 sm:col-span-7 sm:gap-5"><div data-home-reveal="photo" className="relative min-h-[250px] overflow-hidden rounded-[1.75rem] sm:min-h-[290px]"><PlaceholderImage src={photos.caveForestRiver} tone="forest" alt="Deschidere de peșteră către pădure și râu" className="absolute inset-0 size-full" sizes="(min-width: 640px) 58vw, 100vw" /></div><div className="grid gap-4 sm:grid-cols-2 sm:gap-5"><div data-home-reveal="photo" className="relative min-h-[240px] overflow-hidden rounded-[1.75rem] bg-[#293126]"><Image src={photos.stagiu} alt="Membri ai clubului la un stagiu de speologie" fill unoptimized priority sizes="(min-width: 640px) 30vw, 100vw" className="object-cover" /></div><div data-home-reveal className="flex min-h-[240px] flex-col justify-between rounded-[1.75rem] bg-[#dce1c0] p-7"><span className="text-xs font-bold uppercase tracking-[.2em] text-[#68734e]">Cristal · Oradea</span><p className="text-2xl font-semibold leading-tight tracking-[-.04em] sm:text-3xl">Fiecare ieșire începe cu oameni care au aceeași curiozitate.</p><span aria-hidden className="text-3xl">↗</span></div></div></div>
        </div>
      </div>
    </section>
  );
}
