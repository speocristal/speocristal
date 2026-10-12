import { requireSiteContentAdministrator } from "@/lib/admin/auth";

export default async function PesteriSiteAdminLayout({
  children,
}: LayoutProps<"/admin/pesteri">) {
  await requireSiteContentAdministrator();
  return children;
}
