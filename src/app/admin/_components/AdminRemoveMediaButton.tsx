"use client";

import type { ReactElement, ReactNode } from "react";
import {
  AdminDeleteConfirmDialog,
  ADMIN_DELETE_DESCRIPTION_ON_SAVE,
} from "@/app/admin/_components/AdminDeleteConfirmDialog";

type AdminRemoveMediaButtonProps = {
  title: string;
  onConfirm: () => void;
  trigger: ReactElement;
  triggerChildren?: ReactNode;
  confirmLabel?: string;
};

/** Confirmare înainte de scoaterea unei imagini / video / logo din formular. */
export function AdminRemoveMediaButton({
  title,
  onConfirm,
  trigger,
  triggerChildren,
  confirmLabel = "Scoate",
}: AdminRemoveMediaButtonProps) {
  return (
    <AdminDeleteConfirmDialog
      title={title}
      description={ADMIN_DELETE_DESCRIPTION_ON_SAVE}
      onConfirm={onConfirm}
      trigger={trigger}
      triggerChildren={triggerChildren}
      confirmLabel={confirmLabel}
    />
  );
}
