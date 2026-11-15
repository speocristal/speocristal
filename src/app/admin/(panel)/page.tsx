import { requireAdmin } from "@/lib/admin/auth";
import { AdminDashboard } from "../_components/AdminDashboard";

export default async function AdminHomePage() {
  const session = await requireAdmin();
  return (
    <AdminDashboard
      showSiteContent={session.canManageSiteContent}
      showAvize={session.isAdministrator}
    />
  );
}
