"use client";

import { useRouter } from "next/navigation";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import type { MembriActionState } from "./actions";

export function useMembriAction(action: (prev: MembriActionState, fd: FormData) => Promise<MembriActionState>) {
  const router = useRouter();
  const { toast } = useAdminToast();
  return async (prev: MembriActionState, fd: FormData) => {
    const result = await action(prev, fd);
    if (result?.success) {
      toast({
        title: result.success,
        description: result.inviteLink
          ? `Trimite invitatului acest link (copiat) — duce la crearea contului, nu la autentificare:\n${result.inviteLink}`
          : undefined,
        variant: "success",
      });
      if (result.inviteLink && typeof navigator !== "undefined" && navigator.clipboard) {
        void navigator.clipboard.writeText(result.inviteLink);
      }
      router.refresh();
    }
    if (result?.error) toast({ title: result.error, variant: "error" });
    return result;
  };
}
