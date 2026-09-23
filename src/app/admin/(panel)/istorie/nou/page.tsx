import type { Metadata } from "next";
import { Card, CardContent } from "@/components/admin-ui/card";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "../../../_components/PageHeader";
import { createIstorieEntry } from "../actions";
import { IstorieForm } from "../IstorieForm";

export const metadata: Metadata = { title: "Adaugă an" };

export default async function NewIstoriePage() {
  await requireAdmin();

  return (
    <>
      <PageHeader
        title="An nou în cronologie"
        description="Intrarea apare pe site imediat după salvare."
      />
      <Card className="max-w-3xl">
        <CardContent>
          <IstorieForm action={createIstorieEntry} submitLabel="Adaugă" />
        </CardContent>
      </Card>
    </>
  );
}
