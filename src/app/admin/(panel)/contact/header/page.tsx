import {
  AdminPaginaHeroPanel,
  paginaHeroSectionMetadata,
} from "@/app/admin/_components/pagini-hero/AdminPaginaHeroPanel";

export const metadata = paginaHeroSectionMetadata("contact");

export default function AdminContactHeaderPage() {
  return <AdminPaginaHeroPanel slug="contact" />;
}
