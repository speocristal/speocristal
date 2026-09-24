import type { Metadata } from "next";
import { Card, CardContent } from "@/components/admin-ui/card";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "../../../_components/PageHeader";
import { createNoutateEntry } from "../actions";
import { NoutateForm } from "../NoutateForm";

export const metadata: Metadata = { title: "Adaugă noutate" };

export default async function NewNoutatePage() {
  await requireAdmin();

  return (
    <div className="mx-auto w-full max-w-4xl">
      <PageHeader
        title="Noutate nouă"
        description="Noutatea apare pe site imediat după salvare."
      />
      <Card>
        <CardContent>
          <NoutateForm action={createNoutateEntry} submitLabel="Adaugă" />
        </CardContent>
      </Card>
    </div>
  );
}
