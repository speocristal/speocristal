import type { Metadata } from "next";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdministrator } from "@/lib/admin/auth";
import { getMembriForAdmin } from "@/lib/member/data";
import { MembriPanel } from "./MembriPanel";

export const metadata: Metadata = { title: "Membri" };

export default async function AdminMembriPage() {
  await requireAdministrator();
  const rows = await getMembriForAdmin();

  return (
    <AdminShell>
      <AdminPageIntro
        title="Membri club"
        description="Invită membri pe email (Supabase Auth, fără Resend). Ei își setează parola și datele din link. La retrimite poți primi link de copiat manual."
      />
      <MembriPanel rows={rows} />
    </AdminShell>
  );
}
