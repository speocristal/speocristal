"use client";

import { useState } from "react";
import { MailIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import type { AvizCavitate } from "@/lib/avize";
import type { MembruContactPickerOption, MembruPickerOption } from "@/lib/member/picker";
import { AvizeCerereEmailDialog } from "./AvizeCerereEmailDialog";

type AvizDetailCerereButtonProps = {
  entry: AvizCavitate;
  avizEntries: AvizCavitate[];
  membriOptions: MembruPickerOption[];
  membriContactOptions: MembruContactPickerOption[];
  defaultAutor: string;
};

export function AvizDetailCerereButton({
  entry,
  avizEntries,
  membriOptions,
  membriContactOptions,
  defaultAutor,
}: AvizDetailCerereButtonProps) {
  const [requestToken, setRequestToken] = useState("");

  const open = requestToken !== "";

  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={entry.intrari_ramase <= 0}
        title={entry.intrari_ramase <= 0 ? "Nu mai sunt intrări disponibile" : undefined}
        onClick={() => setRequestToken(crypto.randomUUID())}
      >
        <MailIcon aria-hidden />
        Cerere
      </Button>

      {open ? (
        <AvizeCerereEmailDialog
          key={requestToken}
          triggerEntry={entry}
          avizEntries={avizEntries}
          avizAn={entry.an}
          requestToken={requestToken}
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) {
              setRequestToken("");
            }
          }}
          membriOptions={membriOptions}
          membriContactOptions={membriContactOptions}
          defaultAutor={defaultAutor}
        />
      ) : null}
    </>
  );
}
