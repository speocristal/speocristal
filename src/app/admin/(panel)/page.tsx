import { requireAdmin } from "@/lib/admin/auth";
import { getIstorieEntries } from "@/lib/istorie-data";
import { getNoutatiEntries } from "@/lib/noutati-data";
import { AdminDashboard } from "../_components/AdminDashboard";

export default async function AdminHomePage() {
  await requireAdmin();
  const [istorie, noutati] = await Promise.all([
    getIstorieEntries(),
    getNoutatiEntries(),
  ]);

  return <AdminDashboard istorie={istorie} noutati={noutati} />;
}
