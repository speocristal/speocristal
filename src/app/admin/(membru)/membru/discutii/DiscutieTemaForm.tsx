"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { Button } from "@/components/admin-ui/button";
import { Input } from "@/components/admin-ui/input";
import { Textarea } from "@/components/admin-ui/textarea";
import { DISCUTII_LIMITS } from "@/lib/discutii";
import {
  createDiscutieTema,
  type DiscutieTemaFormState,
} from "./actions";

export function DiscutieTemaForm({ cancelHref }: { cancelHref: string }) {
  const [state, action, pending] = useActionState<DiscutieTemaFormState, FormData>(
    createDiscutieTema,
    undefined,
  );
  const values = state?.values;

  return (
    <form action={action} className="space-y-4">
      <AdminBentoTile className="gap-4 p-4 sm:p-6">
        <div className="space-y-1.5">
          <label htmlFor="discutie-titlu" className="text-sm font-medium">
            Titlu temă
          </label>
          <Input
            id="discutie-titlu"
            name="titlu"
            required
            maxLength={DISCUTII_LIMITS.titlu}
            defaultValue={values?.titlu ?? ""}
            placeholder="Ex: Echipament pentru sezonul rece"
          />
          {state?.fieldErrors?.titlu ? (
            <p className="text-sm text-destructive">{state.fieldErrors.titlu}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="discutie-descriere" className="text-sm font-medium">
            Mesaj de deschidere{" "}
            <span className="font-normal text-muted-foreground">(opțional)</span>
          </label>
          <Textarea
            id="discutie-descriere"
            name="descriere"
            rows={5}
            maxLength={DISCUTII_LIMITS.descriere}
            defaultValue={values?.descriere ?? ""}
            placeholder="Contextul discuției…"
            className="min-h-[120px] resize-y"
          />
          {state?.fieldErrors?.descriere ? (
            <p className="text-sm text-destructive">{state.fieldErrors.descriere}</p>
          ) : null}
        </div>

        {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      </AdminBentoTile>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Se publică…" : "Publică discuția"}
        </Button>
        <Button type="button" variant="outline" nativeButton={false} render={<Link href={cancelHref} />}>
          Anulează
        </Button>
      </div>
    </form>
  );
}