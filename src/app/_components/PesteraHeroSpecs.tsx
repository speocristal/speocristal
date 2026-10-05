import type { ComponentPropsWithoutRef } from "react";
import { pesteraSpecRows, type PesteraSpecFields } from "@/lib/pesteri-specs";
import { cn } from "@/lib/utils";

type PesteraHeroSpecsProps = {
  entry: PesteraSpecFields;
  className?: string;
} & ComponentPropsWithoutRef<"ul">;

/** Date tehnice în hero-ul paginii peșterii (sub locație). */
export function PesteraHeroSpecs({ entry, className, ...props }: PesteraHeroSpecsProps) {
  const rows = pesteraSpecRows(entry);
  if (rows.length === 0) {
    return null;
  }

  return (
    <ul
      {...props}
      className={cn(
        "mt-8 flex max-w-5xl flex-col gap-5 sm:mt-10 sm:flex-row sm:flex-wrap sm:gap-x-10 sm:gap-y-6 lg:gap-x-12",
        className,
      )}
    >
      {rows.map((row) => {
        const Icon = row.icon;
        return (
          <li
            key={row.id}
            className="flex min-w-0 items-start gap-3 sm:max-w-[14rem] sm:flex-col sm:gap-2 lg:max-w-none lg:flex-1 lg:gap-2.5"
          >
            <span className="inline-flex items-center gap-2 text-sm font-medium text-white/70 sm:text-[13px]">
              <Icon className="size-4 shrink-0 text-[#dce1b7]" aria-hidden />
              {row.label}
            </span>
            <span className="ml-7 text-base font-semibold tabular-nums text-white sm:ml-0 sm:text-lg">
              {row.valueDetail ? (
                <>
                  <span className="sm:hidden">
                    {row.value} {row.valueDetail}
                  </span>
                  <span className="hidden sm:block">
                    {row.value}
                    <span className="mt-0.5 block text-sm font-medium text-white/85 sm:text-[15px]">
                      {row.valueDetail}
                    </span>
                  </span>
                </>
              ) : (
                row.value
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
