import {
  AdminPaginaHeroPanel,
  paginaHeroSectionMetadata,
} from "@/app/admin/_components/pagini-hero/AdminPaginaHeroPanel";

export const metadata = paginaHeroSectionMetadata("noutati");

export default function AdminNoutatiHeaderPage() {
  return <AdminPaginaHeroPanel slug="noutati" />;
}
