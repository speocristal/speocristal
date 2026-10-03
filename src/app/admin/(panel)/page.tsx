import { requireAdmin } from "@/lib/admin/auth";
import { AdminDashboard } from "../_components/AdminDashboard";

export default async function AdminHomePage() {
  await requireAdmin();
  return <AdminDashboard />;
}
