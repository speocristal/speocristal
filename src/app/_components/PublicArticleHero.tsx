import { cn } from "@/lib/utils";

type PublicArticleHeroProps = {
  /** Copertă articol; fără imagine rămâne fundalul verde solid. */
  coverSrc: string | null;
  children: React.ReactNode;
  className?: string;
};

export function PublicArticleHero({ coverSrc, children, className }: PublicArticleHeroProps) {
  return (
    <header
      className={cn(
        "relative w-full overflow-hidden px-6 pb-14 pt-36 text-white sm:px-10 sm:pb-20 sm:pt-44 lg:px-16",
        !coverSrc && "bg-[#293328]",
        className,
      )}
    >
      {coverSrc ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- copertă din storage */}
          <img
            src={coverSrc}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover object-center"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(23,30,22,.5)_0%,rgba(23,30,22,.82)_40%,rgba(41,51,40,.94)_100%)]"
          />
        </>
      ) : null}
      <div className="relative mx-auto max-w-6xl">{children}</div>
    </header>
  );
}
