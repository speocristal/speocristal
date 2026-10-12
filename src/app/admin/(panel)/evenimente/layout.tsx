import { requireSiteContentAdministrator } from "@/lib/admin/auth";

export default async function EvenimenteAdminLayout({
  children,
}: LayoutProps<"/admin/evenimente">) {
  await requireSiteContentAdministrator();
  return children;
}
