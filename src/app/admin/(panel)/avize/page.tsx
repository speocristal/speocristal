import type { Metadata } from "next";
import Link from "next/link";
import { FileCheckIcon, PlusIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { requireAdministrator } from "@/lib/admin/auth";
import { avizeNouHref, parseAvizAnParam, resolveAvizListAn } from "@/lib/avize";
import { getMembriForRapoartePicker } from "@/lib/member/data";
import {
  defaultIntocmitForEmail,
  membriToContactPickerOptions,
  membriToPickerOptions,
} from "@/lib/member/picker";
import {
  getAvizeAniValues,
  getAvizeCavitati,
  getAvizeCountsByAn,
} from "@/lib/avize-data";
import { AddAvizAnDialog } from "./AddAvizAnDialog";
import { AvizeListPanel } from "./AvizeListPanel";
import { OpenAvizCerereButton } from "./OpenAvizCerereButton";

export const metadata: Metadata = { title: "Avize" };

type PageProps = {
  searchParams: Promise<{ an?: string }>;
};

export default async function AdminAvizePage({ searchParams }: PageProps) {
  const session = await requireAdministrator();
  const { an: anParam } = await searchParams;
  const years = await getAvizeAniValues();
  const activeAn = resolveAvizListAn(parseAvizAnParam(anParam), years);

  const [entries, countsByAn, membri] = await Promise.all([
    getAvizeCavitati(activeAn),
    getAvizeCountsByAn(years),
    getMembriForRapoartePicker(),
  ]);
  const membriOptions = membriToPickerOptions(membri);
  const membriContactOptions = membriToContactPickerOptions(membri);
  const defaultAutor = defaultIntocmitForEmail(session.email, membri);

  return (
    <AdminShell
      toolbar={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <AddAvizAnDialog />
          <OpenAvizCerereButton disabled={entries.length === 0} />
          <Button nativeButton={false} render={<Link href={avizeNouHref(activeAn)} />}>
            <PlusIcon />
            Adaugă
          </Button>
        </div>
      }
    >
      <AdminPageIntro
        title="Avize"
        icon={<FileCheckIcon className="size-5" aria-hidden />}
        description="Registru CPS pe ani — filtrează anul și caută după denumirea cavității."
      />

      <AvizeListPanel
        entries={entries}
        years={years}
        activeAn={activeAn}
        countsByAn={countsByAn}
        membriOptions={membriOptions}
        membriContactOptions={membriContactOptions}
        defaultAutor={defaultAutor}
      />
    </AdminShell>
  );
}