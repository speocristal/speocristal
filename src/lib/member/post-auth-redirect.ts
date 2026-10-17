import { redirect } from "next/navigation";
import { resolvePostAuthPath } from "@/lib/member/auth";

/** Folosit în Server Actions după login / înregistrare. */
export async function redirectAfterAuth() {
  redirect(await resolvePostAuthPath());
}
