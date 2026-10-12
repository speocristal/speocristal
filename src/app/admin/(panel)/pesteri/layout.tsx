import { requireSiteContentAdministrator } from "@/lib/admin/auth";

export default async function PesteriAdminLayout({ children }: LayoutProps<"/admin/pesteri">) {
  await requireSiteContentAdministrator();
  return children;
}
