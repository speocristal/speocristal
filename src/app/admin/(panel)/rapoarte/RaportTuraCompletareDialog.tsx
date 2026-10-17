"use client";

import { useState } from "react";
import { MessageSquarePlusIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/admin-ui/dialog";
import { RaportTuraCompletareForm } from "./RaportTuraCompletareForm";

type RaportTuraCompletareDialogProps = {
  raportId: number;
  defaultValue?: string;
  defaultGalerie?: string[];
  formKey: string;
  revalidatePath: string;
  hasCompletareSaved?: boolean;
};

export function RaportTuraCompletareDialog({
  raportId,
  defaultValue = "",
  defaultGalerie = [],
  formKey,
  revalidatePath,
  hasCompletareSaved = false,
}: RaportTuraCompletareDialogProps) {
  const [open, setOpen] = useState(false);
  const hasExisting =
    hasCompletareSaved || defaultValue.replace(/<[^>]+>/g, "").trim().length > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button type="button" variant="outline">
            <MessageSquarePlusIcon />
            {hasExisting ? "Actualizează completarea" : "Completare"}
          </Button>
        }
      />
      <DialogContent className="max-h-[min(90vh,52rem)] max-w-3xl overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{hasExisting ? "Actualizează completarea" : "Adaugă completare"}</DialogTitle>
          <DialogDescription>
            Nu ești întocmitul acestui raport — textul apare sub descriere (cu numele tău la
            „Completat”); imaginile intră în galeria comună a raportului.
          </DialogDescription>
        </DialogHeader>
        <RaportTuraCompletareForm
          raportId={raportId}
          defaultValue={defaultValue}
          defaultGalerie={defaultGalerie}
          formKey={formKey}
          revalidatePath={revalidatePath}
          hasCompletareSaved={hasCompletareSaved}
          onSaved={() => setOpen(false)}
          layout="dialog"
        />
      </DialogContent>
    </Dialog>
  );
}
