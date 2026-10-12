import { requireSiteContentAdministrator } from "@/lib/admin/auth";

export default async function AcasaAdminLayout({ children }: LayoutProps<"/admin/acasa">) {
  await requireSiteContentAdministrator();
  return children;
}
