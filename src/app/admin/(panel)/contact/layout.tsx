import { requireSiteContentAdministrator } from "@/lib/admin/auth";

export default async function ContactAdminLayout({ children }: LayoutProps<"/admin/contact">) {
  await requireSiteContentAdministrator();
  return children;
}
