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
import { restoreVersiuneContinut } from "./actions";

type RestoreVersiuneButtonProps = {
  versiuneId: number;
  title: string;
  description: string;
};

export function RestoreVersiuneButton({
  versiuneId,
  title,
  description,
}: RestoreVersiuneButtonProps) {
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();

  const handleRestore = () => {
    const formData = new FormData();
    formData.set("versiuneId", String(versiuneId));
    startTransition(() => {
      void restoreVersiuneContinut(formData).catch((error: unknown) => {
        rethrowNavigationErrors(error);
        const message = error instanceof Error ? error.message : "Nu s-a putut restaura.";
        toast({ title: "Nu s-a putut restaura", description: message, variant: "error" });
      });
    });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button type="button" variant="outline" size="sm" disabled={pending} />
        }
      >
        <RotateCcwIcon />
        {pending ? "Se restaurează…" : "Restaurează"}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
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
