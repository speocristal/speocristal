"use client";

import { useEffect, useState, useTransition } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/admin-ui/alert-dialog";
import type { ReactNode } from "react";
import { cn } from "cn";

export type AdminPublicatConfirmDialogCopy = {
  publishTitle: string;
  hideTitle: string;
  publishDescription: ReactNode;
  hideDescription: ReactNode;
  confirmPublish: string;
  confirmHide: string;
  statusOn?: string;
  statusOff?: string;
};

type AdminPublicatConfirmSwitchProps = {
  checked: boolean;
  label: string;
  entityLabel?: string;
  publicPathLabel?: string;
  dialog?: AdminPublicatConfirmDialogCopy;
  pending?: boolean;
  showStatusLabel?: boolean;
  compact?: boolean;
  onConfirm: (next: boolean) => Promise<{ error?: string }>;
  onSuccess?: (next: boolean) => void;
  onError?: (message: string) => void;
};

export function AdminPublicatConfirmSwitch({
  checked,
  label,
  entityLabel = "",
  publicPathLabel = "",
  dialog,
  pending: pendingExternal = false,
  showStatusLabel = true,
  compact = false,
  onConfirm,
  onSuccess,
  onError,
}: AdminPublicatConfirmSwitchProps) {
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState(checked);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!open) {
      setTarget(checked);
    }
  }, [checked, open]);

  const busy = pending || pendingExternal;

  const openConfirm = () => {
    if (busy) return;
    setTarget(!checked);
    setOpen(true);
  };

  const handleConfirm = () => {
    startTransition(async () => {
      const result = await onConfirm(target);
      if (result.error) {
        onError?.(result.error);
        setOpen(false);
        return;
      }
      onSuccess?.(target);
      setOpen(false);
    });
  };

  const publishing = target;
  const statusOn = dialog?.statusOn ?? "Publicat";
  const statusOff = dialog?.statusOff ?? "Draft";

  return (
    <>
      <div
        className={
          compact
            ? "inline-flex items-center gap-2"
            : "flex flex-col items-center gap-1"
        }
      >
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={
            checked
              ? `${label} — publicat pe site, apasă pentru a ascunde`
              : `${label} — draft, apasă pentru a publica`
          }
          disabled={busy}
          onClick={openConfirm}
          className={cn(
            "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
            checked ? "bg-foreground" : "bg-muted-foreground/35",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "pointer-events-none block size-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out",
              checked ? "translate-x-[1.375rem]" : "translate-x-0.5",
            )}
          />
        </button>
        {showStatusLabel ? (
          <span className="text-[0.6875rem] font-medium leading-tight text-muted-foreground">
            {busy ? "…" : checked ? statusOn : statusOff}
          </span>
        ) : null}
      </div>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {publishing
                ? (dialog?.publishTitle ?? "Publici pe site?")
                : (dialog?.hideTitle ?? "Ascunzi de pe site?")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {publishing
                ? (dialog?.publishDescription ?? (
                    <>
                      <span className="font-medium text-foreground">„{label}”</span> va apărea pe{" "}
                      {publicPathLabel}. ({entityLabel})
                    </>
                  ))
                : (dialog?.hideDescription ?? (
                    <>
                      <span className="font-medium text-foreground">„{label}”</span> rămâne în
                      admin ca draft și dispare de pe {publicPathLabel}. ({entityLabel})
                    </>
                  ))}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Renunță</AlertDialogCancel>
            <AlertDialogAction type="button" disabled={busy} onClick={handleConfirm}>
              {busy
                ? "Se salvează…"
                : publishing
                  ? (dialog?.confirmPublish ?? "Publică")
                  : (dialog?.confirmHide ?? "Ascunde")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
