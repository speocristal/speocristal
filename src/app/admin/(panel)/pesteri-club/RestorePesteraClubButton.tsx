"use client";

import { useTransition } from "react";
import { RotateCcwIcon } from "lucide-react";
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
import { Button } from "@/components/admin-ui/button";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { rethrowNavigationErrors } from "@/app/admin/_lib/rethrow-navigation-errors";
import { restorePesteraClubEntry } from "./actions";

type RestorePesteraClubButtonProps = {
  id: number;
  label: string;
};

export function RestorePesteraClubButton({ id, label }: RestorePesteraClubButtonProps) {
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();

  const handleRestore = () => {
    const formData = new FormData();
    formData.set("id", String(id));
    startTransition(() => {
      void restorePesteraClubEntry(formData).catch((error: unknown) => {
        rethrowNavigationErrors(error);
        const description =
          error instanceof Error ? error.message : "Nu s-a putut restaura intrarea.";
        toast({ title: "Nu s-a putut restaura", description, variant: "error" });
      });
    });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={<Button type="button" variant="outline" size="sm" disabled={pending} />}
      >
        <RotateCcwIcon />
        {pending ? "Se restaurează…" : "Restaurează"}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Restaurezi „{label}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Intrarea revine în registrul principal.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Renunță</AlertDialogCancel>
          <AlertDialogAction type="button" disabled={pending} onClick={handleRestore}>
            {pending ? "Se restaurează…" : "Restaurează"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
