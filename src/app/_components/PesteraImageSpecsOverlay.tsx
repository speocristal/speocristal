import {
  pesteraSpecDisplayValue,
  pesteraSpecRows,
  type PesteraSpecFields,
} from "@/lib/pesteri-specs";
import { cn } from "@/lib/utils";

type PesteraImageSpecsOverlayProps = {
  entry: PesteraSpecFields;
  className?: string;
};

/** Badge-uri cu iconițe peste imaginea cardului de peșteră. */
export function PesteraImageSpecsOverlay({ entry, className }: PesteraImageSpecsOverlayProps) {
  const rows = pesteraSpecRows(entry);
  if (rows.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap gap-1.5 bg-gradient-to-t from-[#1a2218]/85 via-[#1a2218]/45 to-transparent px-3 pb-3 pt-10 sm:gap-2 sm:px-4 sm:pb-4",
        className,
      )}
      aria-hidden
    >
      {rows.map((row) => {
        const Icon = row.icon;
        return (
          <span
            key={row.id}
            className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#263024]/75 px-2 py-1 text-[10px] font-semibold tabular-nums text-white backdrop-blur-sm sm:gap-1.5 sm:px-2.5 sm:text-[11px]"
            title={`${row.label}: ${pesteraSpecDisplayValue(row)}`}
          >
            <Icon className="size-3 shrink-0 opacity-90 sm:size-3.5" />
            {row.shortValue}
          </span>
        );
      })}
    </div>
  );
}
