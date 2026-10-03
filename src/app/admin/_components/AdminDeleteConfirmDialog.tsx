"use client";

import type { ReactElement, ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/admin-ui/alert-dialog";

/** Ștergere imediată în baza de date (liste admin). */
export const ADMIN_DELETE_DESCRIPTION_IRREVERSIBLE =
  "Dispare imediat de pe site. Acțiunea nu poate fi anulată.";

/** Scoatere din formular — persistă la salvare. */
export const ADMIN_DELETE_DESCRIPTION_ON_SAVE =
  "Modificarea se aplică după ce salvezi formularul.";

type AdminDeleteConfirmDialogProps = {
  title: ReactNode;
  description?: ReactNode;
  onConfirm: () => void;
  /** Element deschis ca trigger (prop `render` pe AlertDialogTrigger). */
  trigger: ReactElement;
  /** Conținut în interiorul triggerului (icon, text). */
  triggerChildren?: ReactNode;
  confirmLabel?: string;
  confirmPending?: boolean;
  cancelLabel?: string;
};

export function AdminDeleteConfirmDialog({
  title,
  description = ADMIN_DELETE_DESCRIPTION_IRREVERSIBLE,
  onConfirm,
  trigger,
  triggerChildren,
  confirmLabel = "Șterge",
  confirmPending = false,
  cancelLabel = "Renunță",
}: AdminDeleteConfirmDialogProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={trigger}>{triggerChildren}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant="destructive"
            disabled={confirmPending}
            onClick={onConfirm}
          >
            {confirmPending ? "Se șterge…" : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
