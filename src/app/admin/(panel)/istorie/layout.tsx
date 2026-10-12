import { requireSiteContentAdministrator } from "@/lib/admin/auth";

export default async function IstorieAdminLayout({ children }: LayoutProps<"/admin/istorie">) {
  await requireSiteContentAdministrator();
  return children;
}
