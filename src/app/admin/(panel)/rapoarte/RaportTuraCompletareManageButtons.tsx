"use client";

import { RaportTuraCompletareDialog } from "./RaportTuraCompletareDialog";
import { DeleteRaportTuraCompletareButton } from "./DeleteRaportTuraCompletareButton";

type RaportTuraCompletareManageButtonsProps = {
  raportId: number;
  revalidatePath: string;
  formKey: string;
  defaultValue?: string;
  defaultGalerie?: string[];
  hasUserCompletare: boolean;
  /** Fără ștergere (ex. nu ai încă rând salvat). */
  canAddCompletare: boolean;
};

export function RaportTuraCompletareManageButtons({
  raportId,
  revalidatePath,
  formKey,
  defaultValue = "",
  defaultGalerie = [],
  hasUserCompletare,
  canAddCompletare,
}: RaportTuraCompletareManageButtonsProps) {
  const showCompletareDialog = canAddCompletare || hasUserCompletare;
  if (!showCompletareDialog && !hasUserCompletare) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {showCompletareDialog ? (
        <RaportTuraCompletareDialog
          raportId={raportId}
          defaultValue={defaultValue}
          defaultGalerie={defaultGalerie}
          hasUserCompletare={hasUserCompletare}
          formKey={formKey}
          revalidatePath={revalidatePath}
        />
      ) : null}
      {hasUserCompletare ? (
        <DeleteRaportTuraCompletareButton raportId={raportId} revalidatePath={revalidatePath} />
      ) : null}
    </div>
  );
}