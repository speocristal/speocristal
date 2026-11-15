"use client";

import { MailPlusIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";

type OpenAvizCerereButtonProps = {
  disabled?: boolean;
};

export function OpenAvizCerereButton({ disabled }: OpenAvizCerereButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      disabled={disabled}
      title={disabled ? "Adaugă mai întâi o cavitate în aviz" : undefined}
      onClick={() => window.dispatchEvent(new Event("avize:open-cerere"))}
    >
      <MailPlusIcon aria-hidden />
      Adaugă cerere
    </Button>
  );
}
