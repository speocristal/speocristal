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
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader
        title="An nou în cronologie"
        description="Intrarea apare pe site imediat după salvare."
      />
      <Card>
        <CardContent>
          <IstorieForm action={createIstorieEntry} submitLabel="Adaugă" />
        </CardContent>
      </Card>
    </div>
  );
}
