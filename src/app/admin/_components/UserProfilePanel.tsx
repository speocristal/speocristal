import type { ReactNode } from "react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import type { AdminSession } from "@/lib/admin/auth";
import type { MemberRecord } from "@/lib/member/auth";
import { memberStatusLabel, sessionRoleLabel } from "@/lib/account/profile-labels";
import { UserChangePasswordForm } from "./UserChangePasswordForm";
import { UserProfileAvatarForm } from "./UserProfileAvatarForm";
import { UserProfileContactForm } from "./UserProfileContactForm";
import { UserProfileDescriereForm } from "./UserProfileDescriereForm";

const detailLabelClassName =
  "text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground";

function ProfileSectionHeading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div>
      <h2 className={detailLabelClassName}>{title}</h2>
      {description ? (
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}

function DetailField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className={detailLabelClassName}>{label}</dt>
      <dd className="mt-1.5 break-words text-sm leading-snug">{children}</dd>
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
    <div className="space-y-4">
      <AdminBentoTile className="admin-form-panel gap-4 p-4 sm:p-6">
        <ProfileSectionHeading
          title="Imagine de profil"
          description="Apare în meniul din stânga și în lista membrilor."
        />
        <UserProfileAvatarForm
          userId={session.userId}
          email={email}
          prenume={member?.prenume}
          nume={member?.nume}
          avatarUrl={member?.avatarUrl}
          canEdit={canEditContact}
        />
      </AdminBentoTile>

      <AdminBentoTile className="admin-form-panel gap-4 p-4 sm:p-6">
        <ProfileSectionHeading title="Cont" />
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <DetailField label="Email">{email}</DetailField>
          <DetailField label="Rol">{roleLabel}</DetailField>
          {member ? (
            <DetailField label="Status membru">{memberStatusLabel(member.status)}</DetailField>
          ) : null}
        </dl>
      </AdminBentoTile>

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <AdminBentoTile className="admin-form-panel h-full gap-4 p-4 sm:p-6">
          <ProfileSectionHeading
            title="Date de contact"
            description="Vizibile în lista membrilor clubului după salvare."
          />
          <UserProfileContactForm
            embedded
            formKey={[
              member?.id ?? session.email,
              member?.prenume ?? "",
              member?.nume ?? "",
              member?.telefon ?? "",
            ].join("|")}
            statusLabel={null}
            prenume={member?.prenume ?? ""}
            nume={member?.nume ?? ""}
            telefon={member?.telefon ?? ""}
            canEdit={canEditContact}
          />
        </AdminBentoTile>

        <AdminBentoTile className="admin-form-panel h-full gap-4 p-4 sm:p-6">
          <ProfileSectionHeading
            title="Parolă"
            description="Alege o parolă nouă pentru autentificare."
          />
          <UserChangePasswordForm embedded />
        </AdminBentoTile>
      </div>

      <AdminBentoTile className="admin-form-panel gap-4 p-4 sm:p-6">
        <ProfileSectionHeading
          title="Descriere"
          description="Câteva cuvinte despre tine. Vizibilă în lista membrilor clubului."
        />
        <UserProfileDescriereForm
          key={[member?.id ?? session.email, member?.descriere ?? ""].join("|")}
          formKey={[member?.id ?? session.email, member?.descriere ?? ""].join("|")}
          descriere={member?.descriere ?? ""}
          canEdit={canEditContact}
        />
      </AdminBentoTile>
    </div>
  );
}
