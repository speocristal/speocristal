import { UserAvatar } from "@/app/admin/_components/UserAvatar";
import { memberStatusLabel } from "@/lib/account/profile-labels";
import type { MembruProfileRow } from "@/lib/member/data";

function displayName(row: Pick<MembruProfileRow, "prenume" | "nume" | "email">) {
  if (row.prenume?.trim() && row.nume?.trim()) {
    return `${row.prenume.trim()} ${row.nume.trim()}`;
  }
  return row.email;
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 border-b border-border/60 py-3 last:border-0 sm:grid-cols-[7rem_1fr] sm:gap-4">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="text-sm">{value}</dd>
    </div>
  );
}

export function MembruProfileView({
  member,
  panelRoleLabel,
}: {
  member: MembruProfileRow;
  panelRoleLabel?: string | null;
}) {
  const name = displayName(member);

  return (
    <div className="admin-form-panel max-w-2xl space-y-6 rounded-2xl border p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <UserAvatar
          size="lg"
          email={member.email}
          prenume={member.prenume}
          nume={member.nume}
          avatarUrl={member.avatarUrl}
        />
        <div>
          <h2 className="text-lg font-semibold">{name}</h2>
          <p className="text-sm text-muted-foreground">{memberStatusLabel(member.status)}</p>
        </div>
      </div>
      <dl>
        <ProfileRow label="Email" value={member.email} />
        <ProfileRow label="Telefon" value={member.telefon?.trim() || "—"} />
        {panelRoleLabel ? <ProfileRow label="Rol panou" value={panelRoleLabel} /> : null}
      </dl>
    </div>
  );
}
