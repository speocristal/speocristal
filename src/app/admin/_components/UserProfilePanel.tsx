import type { AdminSession } from "@/lib/admin/auth";
import type { MemberRecord } from "@/lib/member/auth";
import { memberStatusLabel, sessionRoleLabel } from "@/lib/account/profile-labels";
import { UserChangePasswordForm } from "./UserChangePasswordForm";
import { UserProfileAvatarForm } from "./UserProfileAvatarForm";
import { UserProfileContactForm } from "./UserProfileContactForm";

function AccountInfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 border-b border-border/60 py-3 last:border-0 sm:grid-cols-[7rem_1fr] sm:gap-4">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="text-sm">{value}</dd>
    </div>
  );
}

export function UserProfilePanel({
  session,
  member,
}: {
  session: AdminSession;
  member: MemberRecord | null;
}) {
  const canEditContact = session.isAdmin || member?.status === "approved";
  const roleLabel = sessionRoleLabel(session);
  const email = member?.email ?? session.email;

  return (
    <div className="space-y-8">
      <section className="admin-form-panel max-w-2xl space-y-4 rounded-2xl border p-4 sm:p-6">
        <div>
          <h2 className="text-sm font-semibold">Imagine de profil</h2>
          <p className="text-sm text-muted-foreground">
            Apare în meniul din stânga și în lista membrilor.
          </p>
        </div>
        <UserProfileAvatarForm
          userId={session.userId}
          email={email}
          prenume={member?.prenume}
          nume={member?.nume}
          avatarUrl={member?.avatarUrl}
          canEdit={canEditContact}
        />
      </section>

      <section className="admin-form-panel max-w-2xl rounded-2xl border p-4 sm:p-6">
        <h2 className="text-sm font-semibold">Cont</h2>
        <dl className="mt-3">
          <AccountInfoRow label="Email" value={email} />
          <AccountInfoRow label="Rol" value={roleLabel} />
        </dl>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold">Date de contact</h2>
          <p className="text-sm text-muted-foreground">
            Vizibile în lista membrilor clubului după salvare.
          </p>
        </div>
        <UserProfileContactForm
          formKey={[
            member?.id ?? session.email,
            member?.prenume ?? "",
            member?.nume ?? "",
            member?.telefon ?? "",
          ].join("|")}
          statusLabel={member ? memberStatusLabel(member.status) : null}
          prenume={member?.prenume ?? ""}
          nume={member?.nume ?? ""}
          telefon={member?.telefon ?? ""}
          canEdit={canEditContact}
        />
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold">Parolă</h2>
          <p className="text-sm text-muted-foreground">
            Alege o parolă nouă pentru autentificare.
          </p>
        </div>
        <UserChangePasswordForm />
      </section>
    </div>
  );
}
