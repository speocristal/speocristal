import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminToolbarBack } from "@/app/admin/_components/AdminToolbarBack";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { DiscutieThread } from "@/app/admin/(membru)/membru/discutii/DiscutieThread";
import { DeleteDiscutieTemaButton } from "@/app/admin/(membru)/membru/discutii/DeleteDiscutieButton";
import { EditDiscutieTemaButton } from "@/app/admin/(membru)/membru/discutii/EditDiscutieButton";
import { requireAdmin } from "@/lib/admin/auth";
import {
  buildDiscutieAuthorLookups,
  discutieAuthorMapToJson,
  discutieAuthorSnapshot,
} from "@/lib/discutii-authors";
import {
  getComentariiForDiscutieTema,
  getDiscutieTemaById,
} from "@/lib/discutii-data";
import { DISCUTII_ADMIN_PATH } from "@/lib/discutii";
import { getMembriDirectorClub } from "@/lib/member/data";

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/admin/discutii/[id]">): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    return { title: "Discuție" };
  }
  const tema = await getDiscutieTemaById(parsed);
  return { title: tema?.titlu ?? "Discuție" };
}

export default async function AdminDiscutieDetailPage({
  params,
}: PageProps<"/admin/discutii/[id]">) {
  const session = await requireAdmin();
  const { id: rawId } = await params;
  const id = parseId(rawId);
  if (!id) {
    notFound();
  }

  const [tema, comentarii, director] = await Promise.all([
    getDiscutieTemaById(id),
    getComentariiForDiscutieTema(id),
    getMembriDirectorClub(),
  ]);

  if (!tema) {
    notFound();
  }

  const lookups = buildDiscutieAuthorLookups(
    director.map((row) => ({
      id: row.id,
      userId: row.userId,
      email: row.email,
      prenume: row.prenume,
      nume: row.nume,
      avatarUrl: row.avatarUrl,
    })),
  );

  const userIds = new Set<string>([
    session.userId,
    tema.creat_de,
    ...comentarii.map((c) => c.creat_de),
  ]);
  const authorsByUserId = new Map<string, ReturnType<typeof discutieAuthorSnapshot>>();
  for (const userId of userIds) {
    authorsByUserId.set(
      userId,
      discutieAuthorSnapshot(
        userId,
        lookups,
        userId === session.userId ? session.email : undefined,
      ),
    );
  }

  return (
    <AdminShell
      className="discussion-detail-shell"
      toolbarStart={<AdminToolbarBack href={DISCUTII_ADMIN_PATH} />}
    >
      <div className="discussion-detail-page sm:space-y-4">
        <AdminPageIntro
          className="discussion-detail-intro"
          title={tema.titlu}
          description="Comentariile se actualizează în timp real."
          actions={
            <div className="flex flex-wrap gap-2">
              <EditDiscutieTemaButton
                id={tema.id}
                titlu={tema.titlu}
                descriere={tema.descriere}
              />
              {session.isAdministrator ? (
                <DeleteDiscutieTemaButton id={tema.id} titlu={tema.titlu} />
              ) : null}
            </div>
          }
        />
        <DiscutieThread
          tema={tema}
          initialComentarii={comentarii}
          authorsByUserId={discutieAuthorMapToJson(authorsByUserId)}
          currentUserId={session.userId}
          canModerate
        />
      </div>
    </AdminShell>
  );
}