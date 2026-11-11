import type { ReactNode } from "react";
import { UserAvatar } from "@/app/admin/_components/UserAvatar";
import type { MembruInactivDinRaport } from "@/lib/membri-inactivi-rapoarte";

function ProfileRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-border/60 py-3 last:border-0 sm:grid-cols-[7rem_1fr] sm:gap-4">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

function formatTuraDate(iso: string | null) {
  if (!iso) {
    return "—";
  }
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) {
    return iso;
  }
  return `${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}.${y}`;
}

export function MembruInactivProfileView({ inactiv }: { inactiv: MembruInactivDinRaport }) {
  return (
    <div className="admin-form-panel w-full space-y-6 rounded-2xl border p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <UserAvatar size="lg" email={inactiv.displayName} />
        <div>
          <h2 className="text-lg font-semibold">{inactiv.displayName}</h2>
          <p className="text-sm text-muted-foreground">Fără cont în registru</p>
        </div>
      </div>
      <dl>
        <ProfileRow label="Sursă">Nume din rapoarte de tură</ProfileRow>
        <ProfileRow label="Rapoarte">
          <span className="tabular-nums">
            {inactiv.raportCount} {inactiv.raportCount === 1 ? "raport" : "rapoarte"}
          </span>
        </ProfileRow>
        <ProfileRow label="Ultima tură">
          <span className="tabular-nums">{formatTuraDate(inactiv.ultimaTura)}</span>
        </ProfileRow>
      </dl>
    </div>
  );
}
