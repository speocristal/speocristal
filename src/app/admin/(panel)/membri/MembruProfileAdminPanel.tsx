"use client";

import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import type { AdminRole } from "@/lib/admin/auth";
import { isPrimaryAdminEmail } from "@/lib/admin/primary-admin-email";
import type { MembruRow } from "@/lib/member/data";
import { MembruAdminMemberActions } from "./MembruAdminMemberActions";
import { MembruRolSelect } from "./MembruRolSelect";

export function MembruProfileAdminPanel({
  member,
  panelRole,
  canManage,
  canAssignAdministrator,
  sessionEmail,
}: {
  member: MembruRow;
  panelRole: AdminRole | undefined;
  canManage: boolean;
  canAssignAdministrator: boolean;
  sessionEmail: string;
}) {
  const isSelf = member.email.toLowerCase() === sessionEmail.toLowerCase();

  if (!canManage) {
    return null;
  }

  return (
    <AdminBentoTile className="admin-form-panel gap-4 p-4 sm:p-6">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Administrare cont
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Rol în panou și acțiuni sensibile — reset parolă trimite pe email un link securizat
          (recuperare Supabase), fără a vedea sau seta parola.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 sm:items-start">
        <div className="grid gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">Rol panou</span>
          <MembruRolSelect
            row={member}
            panelRole={panelRole}
            canManage={canManage && !isPrimaryAdminEmail(member.email)}
            canAssignAdministrator={canAssignAdministrator}
            isSelf={isSelf}
          />
        </div>
        <div className="grid gap-1.5 sm:justify-items-end">
          <span className="text-xs font-medium text-muted-foreground sm:text-right">Acțiuni</span>
          <MembruAdminMemberActions
            row={member}
            canManage={canManage}
            canDeleteMember={canAssignAdministrator}
            isSelf={isSelf}
            layout="stack"
            className="w-full sm:max-w-xs"
          />
        </div>
      </div>
    </AdminBentoTile>
  );
}
