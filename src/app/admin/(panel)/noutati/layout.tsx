import { requireSiteContentAdministrator } from "@/lib/admin/auth";

export default async function NoutatiAdminLayout({ children }: LayoutProps<"/admin/noutati">) {
  await requireSiteContentAdministrator();
  return children;
}
