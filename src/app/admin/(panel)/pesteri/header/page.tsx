import {
  AdminPaginaHeroPanel,
  paginaHeroSectionMetadata,
} from "@/app/admin/_components/pagini-hero/AdminPaginaHeroPanel";

export const metadata = paginaHeroSectionMetadata("pesteri");

export default function AdminPesteriHeaderPage() {
  return <AdminPaginaHeroPanel slug="pesteri" />;
}
