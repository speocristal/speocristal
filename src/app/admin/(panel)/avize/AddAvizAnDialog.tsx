"use client";

import { useActionState, useEffect } from "react";
import { PlusIcon } from "lucide-react";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { Button } from "@/components/admin-ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/admin-ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import { createAvizAn, type AvizAnFormState } from "./actions";

export function AddAvizAnDialog() {
  const { toast } = useAdminToast();
  const [state, formAction, pending] = useActionState(createAvizAn, undefined);

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut adăuga", description: state.error, variant: "error" });
    }
    if (state?.fieldErrors?.an) {
      toast({ title: "Verifică formularul", description: state.fieldErrors.an, variant: "error" });
    }
  }, [state?.error, state?.fieldErrors?.an, toast]);

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button type="button" variant="outline">
            <PlusIcon />
            An nou
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tab nou pentru avize</DialogTitle>
          <DialogDescription>
            Adaugă un an calendaristic (ex. 2027). Lista pentru acel an va fi goală până adaugi
            cavități.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction}>
          <Field data-invalid={Boolean(state?.fieldErrors?.an) || undefined}>
            <FieldLabel htmlFor="aviz-an">An</FieldLabel>
            <Input
              id="aviz-an"
              name="an"
              type="number"
              inputMode="numeric"
              min={2000}
              max={2100}
              required
              disabled={pending}
              placeholder="2027"
            />
            <FieldError>{state?.fieldErrors?.an}</FieldError>
          </Field>
          <DialogFooter className="mt-6">
            <DialogClose render={<Button type="button" variant="outline" disabled={pending} />}>
              Renunță
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Se adaugă…" : "Adaugă an"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}