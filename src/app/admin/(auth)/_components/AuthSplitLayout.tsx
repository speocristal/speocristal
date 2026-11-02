import Image from "next/image";
import authHero from "@/assets/imgs/auth-hero.webp";

const GRAIN_IMAGE =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

function AuthHeroPanel({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="absolute inset-0">
        <Image
          src={authHero}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[#10180f]/90 via-[#10180f]/35 to-[#10180f]/15"
        />
        <div className="absolute inset-0 bg-[#293328]/20 mix-blend-multiply" aria-hidden />
      </div>
      <div className="absolute inset-x-0 bottom-0 z-10 p-8 text-white sm:p-10 lg:p-12">
        <p className="text-xs font-bold uppercase tracking-[.22em] text-white/75">
          Clubul de Speologie Cristal Oradea
        </p>
        <p className="mt-3 hidden max-w-[14ch] text-3xl font-semibold leading-[1.02] tracking-[-.055em] sm:block sm:mt-4 sm:text-4xl lg:text-[2.65rem]">
          Spațiul membrilor, sub aceeași echipă.
        </p>
      </div>
    </div>
  );
}

function AuthSurveyContours() {
  return (
    <svg
      viewBox="0 0 720 900"
      className="absolute inset-0 size-full text-[#3f4a32] opacity-[0.28] [mask-image:radial-gradient(ellipse_48%_52%_at_50%_46%,transparent_28%,black_72%)] [-webkit-mask-image:radial-gradient(ellipse_48%_52%_at_50%_46%,transparent_28%,black_72%)] dark:text-[#d9e0b4] dark:opacity-[0.16]"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path
          strokeWidth="1.15"
          d="M-40 430C40 390 92 348 118 300c28-52 18-118-22-168M118 300c48-8 128 22 168 86 22 36 18 78-8 108"
        />
        <path
          strokeWidth="0.95"
          d="M-20 448C52 412 108 372 132 322c22-44 12-96-18-138"
        />
        <path
          strokeWidth="1.2"
          d="M278 494c36 62 28 150-18 208-42 54-118 78-178 52-48-20-78-72-70-122 8-52 62-86 118-78 48 8 92 42 118 86"
        />
        <path
          strokeWidth="0.95"
          d="M262 518c28 50 20 122-16 168-34 44-96 62-144 42-38-16-62-58-56-98 6-40 50-68 94-62 38 6 74 34 96 70"
        />
        <path
          strokeWidth="1.15"
          d="M278 494c72-18 168-8 228 46 48 44 72 118 58 186-12 58-58 108-118 128-72 24-154-8-186-72"
        />
        <path
          strokeWidth="0.95"
          d="M304 516c58-14 136-6 184 38 40 36 58 96 46 150-10 46-48 86-96 102-58 20-124-6-150-58"
        />
        <path
          strokeWidth="1.1"
          d="M506 540c86 12 168-28 214-96 32-48 38-118 8-172-28-50-88-78-146-66-46 10-84 48-96 94"
        />
        <path
          strokeWidth="0.9"
          d="M528 548c70 8 136-24 172-80 26-40 30-96 6-140-22-40-72-62-118-52-38 8-68 40-78 76"
        />
        <path
          strokeWidth="1.1"
          d="M506 540c48 64 42 168-22 236-48 52-128 74-196 48"
        />
        <path
          strokeWidth="1.05"
          d="M720 168C640 148 572 176 538 230c-28 44-28 102 4 142 26 32 70 48 112 42 48-8 92-42 114-84"
        />
        <path
          strokeWidth="0.9"
          d="M700 188c-64-16-116 8-142 50-22 36-22 82 4 114 22 26 58 38 92 34"
        />
        <path
          strokeWidth="1"
          d="M538 230c-36-62-28-150 26-206C610-20 700-8 720 40"
        />
        <path
          strokeWidth="0.95"
          d="M420 820c62 40 150 48 228 12 64-30 110-92 122-162"
        />
        <path
          strokeWidth="0.85"
          d="M448 836c50 30 122 36 184 8 52-24 90-74 100-130"
        />
      </g>
      <g stroke="currentColor" strokeDasharray="2.5 5.5" strokeWidth="0.9" opacity="0.55">
        <polyline points="90,310 210,430 278,494 506,540 620,470 690,210" />
        <polyline points="278,494 210,620 150,730" />
      </g>
      <g fill="currentColor">
        <circle cx="210" cy="430" r="2.3" />
        <circle cx="278" cy="494" r="2.5" />
        <circle cx="506" cy="540" r="2.3" />
        <circle cx="620" cy="470" r="2.1" />
        <circle cx="690" cy="210" r="2.1" />
        <circle cx="210" cy="620" r="2.1" />
      </g>
    </svg>
  );
}

function AuthFormAtmosphere() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[#e7ebdc] dark:bg-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(100%_90%_at_-10%_40%,rgba(72,86,48,0.22),transparent_55%)] dark:bg-[radial-gradient(100%_90%_at_-10%_40%,rgba(196,206,148,0.14),transparent_58%)]" />
      <div className="absolute -top-32 -right-20 size-[32rem] rounded-full bg-[radial-gradient(circle,rgba(168,175,129,0.32),transparent_68%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(168,175,129,0.12),transparent_68%)]" />
      <div className="absolute right-[8%] bottom-[4%] size-[24rem] rounded-full bg-[radial-gradient(circle,rgba(82,96,58,0.14),transparent_70%)] blur-3xl dark:bg-[radial-gradient(circle,rgba(168,175,129,0.08),transparent_70%)]" />
      <AuthSurveyContours />
      <div
        className="absolute inset-0 opacity-[0.2] mix-blend-multiply dark:opacity-[0.14] dark:mix-blend-overlay"
        style={{ backgroundImage: GRAIN_IMAGE, backgroundSize: "180px 180px" }}
      />
      <div className="absolute inset-y-0 left-0 hidden w-36 bg-gradient-to-r from-[#141c12]/18 to-transparent lg:block dark:from-black/50" />
    </div>
  );
}

function AuthNorthMark() {
  return (
    <div
      aria-hidden
      className="absolute bottom-6 left-6 hidden flex-col items-center gap-0.5 text-[#5d664c]/60 lg:flex dark:text-white/30"
    >
      <span className="text-[9px] font-bold leading-none tracking-[.18em]">N</span>
      <svg width="14" height="28" viewBox="0 0 14 28" fill="none">
        <path d="M7 0 13 13H1L7 0Z" fill="currentColor" />
        <path d="M7 28 1 15h12L7 28Z" fill="currentColor" opacity="0.38" />
      </svg>
    </div>
  );
}

export function AuthSplitLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col lg:grid lg:grid-cols-2">
      <AuthHeroPanel className="relative h-44 shrink-0 overflow-hidden sm:h-52 lg:sticky lg:top-0 lg:h-svh lg:min-h-svh" />

      <div className="relative isolate flex flex-1 flex-col overflow-hidden bg-[#e7ebdc] dark:bg-background">
        <AuthFormAtmosphere />
        <div className="relative flex flex-1 flex-col justify-center px-4 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-16 lg:pb-24 xl:px-16">
          <div className="mx-auto w-full max-w-[420px] [&_[data-slot=card]]:border-border/40 [&_[data-slot=card]]:bg-card/85 [&_[data-slot=card]]:shadow-[0_30px_80px_-36px_rgba(24,25,15,0.42)] [&_[data-slot=card]]:ring-[#5d664c]/10 [&_[data-slot=card]]:backdrop-blur-xl dark:[&_[data-slot=card]]:bg-card/70 dark:[&_[data-slot=card]]:shadow-black/50">
            {children}
          </div>
        </div>
        <AuthNorthMark />
        <p className="pointer-events-none absolute inset-x-0 bottom-6 hidden text-center text-[10px] font-bold uppercase tracking-[.22em] text-[#5f694c]/80 lg:block dark:text-white/35">
          Spațiu intern · Cristal Oradea
        </p>
      </div>
    </div>
  );
}
