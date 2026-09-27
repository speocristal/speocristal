import {
  AdminPaginaHeroPanel,
  paginaHeroSectionMetadata,
} from "@/app/admin/_components/pagini-hero/AdminPaginaHeroPanel";

export const metadata = paginaHeroSectionMetadata("acasa");

export default function AdminAcasaHeaderPage() {
  return <AdminPaginaHeroPanel slug="acasa" />;
}
