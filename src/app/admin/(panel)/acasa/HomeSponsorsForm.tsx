"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import type { HomeSponsorEntry } from "@/lib/home-data";
import { saveHomeSponsorsAction, type HomeSponsorsFormState } from "./actions";
import { SponsorLogoUploader } from "./SponsorLogoUploader";

type SponsorRow = { key: string; nume: string; url: string; logo_url: string };

function sponsorRowsFromData(sponsori: HomeSponsorEntry[]): SponsorRow[] {
  if (sponsori.length === 0) {
    return [{ key: "0", nume: "", url: "", logo_url: "" }];
  }
  return sponsori.map((row) => ({
    key: String(row.id),
    nume: row.nume,
    url: row.url ?? "",
    logo_url: row.logo_url ?? "",
  }));
}

export function HomeSponsorsForm({ sponsori }: { sponsori: HomeSponsorEntry[] }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<HomeSponsorsFormState, FormData>(
    saveHomeSponsorsAction,
    undefined,
  );
  const [sponsorRows, setSponsorRows] = useState<SponsorRow[]>(() => sponsorRowsFromData(sponsori));

  useEffect(() => {
    if (state?.success) {
      router.refresh();
    }
  }, [state?.success, router]);

  return (
    <form action={formAction}>
      <FieldGroup className="gap-6">
        <AdminFormPanel>
          <Field>
            {state?.fieldErrors?.sponsori ? (
              <FieldError className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
                {state.fieldErrors.sponsori}
              </FieldError>
            ) : null}
            <ul className="space-y-6">
              {sponsorRows.map((row, index) => (
                <li key={row.key} className="rounded-xl border border-border/60 p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <FieldLabel className="mb-0">Sponsor {index + 1}</FieldLabel>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Șterge sponsorul"
                      onClick={() =>
                        setSponsorRows((current) => current.filter((r) => r.key !== row.key))
                      }
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input name="sponsor_nume" defaultValue={row.nume} placeholder="Nume afișat" />
                    <Input
                      name="sponsor_url"
                      type="url"
                      defaultValue={row.url}
                      placeholder="https://… (opțional)"
                    />
                  </div>
                  <div className="mt-4">
                    <FieldDescription className="mb-2">Logo (PNG/SVG/JPG, max. 10 MB)</FieldDescription>
                    <SponsorLogoUploader
                      key={row.key}
                      name="sponsor_logo_url"
                      defaultUrl={row.logo_url}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() =>
                setSponsorRows((current) => [
                  ...current,
                  { key: `new-${Date.now()}`, nume: "", url: "", logo_url: "" },
                ])
              }
            >
              <PlusIcon />
              Adaugă sponsor
            </Button>
          </Field>
        </AdminFormPanel>

        {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}

        <div className="flex justify-end">
          <Button type="submit" disabled={pending}>
            {pending ? "Se salvează…" : "Salvează sponsorii"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
