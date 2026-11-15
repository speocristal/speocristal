"use client";

import { useActionState, useEffect } from "react";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import Link from "next/link";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import { Textarea } from "@/components/admin-ui/textarea";
import type { AvizCavitate } from "@/lib/avize";
import { AVIZE_ADMIN_PATH, avizeListHref } from "@/lib/avize";
import type { AvizFormState } from "./actions";

type AvizeFormProps = {
  action: (
    previous: AvizFormState,
    formData: FormData,
  ) => Promise<AvizFormState>;
  /** Anul avizului (obligatoriu la creare; la editare se ia din `entry`). */
  an: number;
  entry?: AvizCavitate;
  submitLabel: string;
};

export function AvizeForm({ action, an, entry, submitLabel }: AvizeFormProps) {
  const { toast } = useAdminToast();
  const [state, formAction, pending] = useActionState(action, undefined);
  const errors = state?.fieldErrors;

  const values = state?.values ?? {
    ordine: entry ? String(entry.ordine) : "",
    denumireCavitate: entry?.denumire_cavitate ?? "",
    nrInventar: entry?.nr_inventar ?? "",
    ariaNaturala: entry?.aria_naturala_protejata ?? "",
    nrIntrari: entry ? String(entry.nr_intrari) : "",
    nrPers: entry ? String(entry.nr_pers) : "",
    intrariRamase: entry ? String(entry.intrari_ramase) : "",
  };

  const fieldsKey = state?.values ? JSON.stringify(state.values) : "initial";

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut salva", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  useEffect(() => {
    if (!errors) {
      return;
    }
    const message = Object.values(errors).find((value) => typeof value === "string" && value);
    if (message) {
      toast({ title: "Verifică formularul", description: message, variant: "error" });
    }
  }, [errors, toast]);

  const listAn = entry?.an ?? an;

  return (
    <form action={formAction}>
      <input type="hidden" name="an" value={listAn} readOnly />
      <FieldGroup key={fieldsKey}>
        <Field data-invalid={Boolean(errors?.denumireCavitate) || undefined}>
          <FieldLabel htmlFor="denumireCavitate">Denumire cavitate</FieldLabel>
          <Input
            id="denumireCavitate"
            name="denumireCavitate"
            defaultValue={values.denumireCavitate}
            required
            disabled={pending}
          />
          <FieldError>{errors?.denumireCavitate}</FieldError>
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors?.nrInventar) || undefined}>
            <FieldLabel htmlFor="nrInventar">Nr. de inventar</FieldLabel>
            <Input
              id="nrInventar"
              name="nrInventar"
              defaultValue={values.nrInventar}
              required
              disabled={pending}
            />
            <FieldError>{errors?.nrInventar}</FieldError>
          </Field>

          <Field data-invalid={Boolean(errors?.ordine) || undefined}>
            <FieldLabel htmlFor="ordine">Ordine în listă</FieldLabel>
            <Input
              id="ordine"
              name="ordine"
              type="number"
              inputMode="numeric"
              min={0}
              defaultValue={values.ordine}
              disabled={pending}
            />
            <FieldDescription>Lăsat gol = 0. Folosit la sortare în tabel.</FieldDescription>
            <FieldError>{errors?.ordine}</FieldError>
          </Field>
        </div>

        <Field data-invalid={Boolean(errors?.ariaNaturala) || undefined}>
          <FieldLabel htmlFor="ariaNaturala">Aria naturală protejată</FieldLabel>
          <Textarea
            id="ariaNaturala"
            name="ariaNaturala"
            rows={3}
            defaultValue={values.ariaNaturala}
            required
            disabled={pending}
          />
          <FieldError>{errors?.ariaNaturala}</FieldError>
        </Field>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Field data-invalid={Boolean(errors?.nrIntrari) || undefined}>
            <FieldLabel htmlFor="nrIntrari">Nr. intrări</FieldLabel>
            <Input
              id="nrIntrari"
              name="nrIntrari"
              type="number"
              inputMode="numeric"
              min={0}
              defaultValue={values.nrIntrari}
              required
              disabled={pending}
            />
            <FieldError>{errors?.nrIntrari}</FieldError>
          </Field>

          <Field data-invalid={Boolean(errors?.intrariRamase) || undefined}>
            <FieldLabel htmlFor="intrariRamase">Intrări rămase</FieldLabel>
            <Input
              id="intrariRamase"
              name="intrariRamase"
              type="number"
              inputMode="numeric"
              min={0}
              defaultValue={values.intrariRamase}
              disabled={pending}
            />
            <FieldDescription>La aviz nou, gol = același număr ca la intrări.</FieldDescription>
            <FieldError>{errors?.intrariRamase}</FieldError>
          </Field>

          <Field data-invalid={Boolean(errors?.nrPers) || undefined}>
            <FieldLabel htmlFor="nrPers">Nr. pers.</FieldLabel>
            <Input
              id="nrPers"
              name="nrPers"
              type="number"
              inputMode="numeric"
              min={1}
              defaultValue={values.nrPers}
              required
              disabled={pending}
            />
            <FieldError>{errors?.nrPers}</FieldError>
          </Field>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button type="submit" disabled={pending}>
            {pending ? "Se salvează…" : submitLabel}
          </Button>
          <Button
            nativeButton={false}
            variant="outline"
            render={
              <Link
                href={entry ? `${AVIZE_ADMIN_PATH}/${entry.id}` : avizeListHref(listAn)}
              />
            }
          >
            Renunță
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}