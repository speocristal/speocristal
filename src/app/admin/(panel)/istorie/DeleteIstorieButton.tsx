"use client";

import { useTransition } from "react";
import { Trash2Icon } from "lucide-react";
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
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { Button } from "@/components/admin-ui/button";
import { rethrowNavigationErrors } from "@/app/admin/_lib/rethrow-navigation-errors";
import { deleteIstorieEntry } from "./actions";

type DeleteIstorieButtonProps = {
  id: number;
  label: string;
  /** `icon` pentru rândurile din tabel, `full` pentru pagina de editare. */
  appearance?: "icon" | "full";
};

export function DeleteIstorieButton({
  id,
  label,
  appearance = "icon",
}: DeleteIstorieButtonProps) {
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();

  const handleDelete = () => {
    const formData = new FormData();
    formData.set("id", String(id));
    startTransition(() => {
      void deleteIstorieEntry(formData).catch((error: unknown) => {
        rethrowNavigationErrors(error);
        const description =
          error instanceof Error ? error.message : "Nu s-a putut șterge intrarea.";
        toast({ title: "Nu s-a putut șterge", description, variant: "error" });
      });
    });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          appearance === "icon" ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-destructive"
              aria-label={`Șterge ${label}`}
              disabled={pending}
            />
          ) : (
            <Button type="button" variant="outline" disabled={pending} />
          )
        }
      >
        <Trash2Icon />
        {appearance === "full" ? (pending ? "Se șterge…" : "Șterge") : null}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Ștergi intrarea „{label}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Intrarea dispare imediat de pe site. Acțiunea nu poate fi anulată.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Renunță</AlertDialogCancel>
          <AlertDialogAction type="button" variant="destructive" onClick={handleDelete}>
            Șterge
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
