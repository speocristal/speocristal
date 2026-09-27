import {
  AdminPaginaHeroPanel,
  paginaHeroSectionMetadata,
} from "@/app/admin/_components/pagini-hero/AdminPaginaHeroPanel";

export const metadata = paginaHeroSectionMetadata("istorie");

export default function AdminIstorieHeaderPage() {
  return <AdminPaginaHeroPanel slug="istorie" />;
}
