import { requireAdmin } from "@/lib/admin/auth";
import { getIstorieEntries } from "@/lib/istorie-data";
import { getNoutatiEntries } from "@/lib/noutati-data";
import { getPesteriEntries } from "@/lib/pesteri-data";
import { AdminDashboard } from "../_components/AdminDashboard";

export default async function AdminHomePage() {
  await requireAdmin();
  const [istorie, noutati, pesteri] = await Promise.all([
    getIstorieEntries(),
    getNoutatiEntries(),
    getPesteriEntries(),
  ]);

  return <AdminDashboard istorie={istorie} noutati={noutati} pesteri={pesteri} />;
}
