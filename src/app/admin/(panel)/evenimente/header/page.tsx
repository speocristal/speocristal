import {
  AdminPaginaHeroPanel,
  paginaHeroSectionMetadata,
} from "@/app/admin/_components/pagini-hero/AdminPaginaHeroPanel";

export const metadata = paginaHeroSectionMetadata("evenimente");

export default function AdminEvenimenteHeaderPage() {
  return <AdminPaginaHeroPanel slug="evenimente" />;
}
