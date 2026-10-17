import { telefonTelHref } from "@/lib/telefon";
import { cn } from "@/lib/utils";

type TelefonLinkProps = {
  telefon: string | null | undefined;
  className?: string;
  emptyLabel?: string;
};

export function TelefonLink({
  telefon,
  className,
  emptyLabel = "—",
}: TelefonLinkProps) {
  const trimmed = telefon?.trim();
  if (!trimmed) {
    return <span className={className}>{emptyLabel}</span>;
  }

  const href = telefonTelHref(trimmed);
  if (!href) {
    return <span className={className}>{trimmed}</span>;
  }

  return (
    <a
      href={href}
      className={cn("underline-offset-4 hover:underline", className)}
    >
      {trimmed}
    </a>
  );
}
