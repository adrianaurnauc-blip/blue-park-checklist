import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AppHeader } from "@/components/AppHeader";
import { NonConformityForm } from "./NonConformityForm";

export default async function NonConformityPage({
  params,
}: PageProps<"/checklist/[id]/nao-conformidade/[itemId]">) {
  const { id, itemId } = await params;
  const session = await auth();
  const user = session!.user;

  const [checklist, item] = await Promise.all([
    prisma.checklist.findUnique({ where: { id } }),
    prisma.checklistItem.findUnique({
      where: { id: itemId },
      include: { category: true },
    }),
  ]);

  if (!checklist || !item) notFound();
  if (checklist.userId !== user.id) redirect("/");
  if (checklist.status !== "EM_ANDAMENTO") redirect(`/checklist/${id}`);

  return (
    <div className="flex-1 flex flex-col bg-background">
      <AppHeader
        userName={user.name}
        backHref={`/checklist/${id}`}
        title="Registrar Não Conformidade"
      />
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-6 flex flex-col gap-5">
        <div className="rounded-lg border border-brand-100 bg-brand-50 px-3 py-2">
          <p className="text-xs text-brand-600">{item.category.name}</p>
          <p className="font-semibold text-brand-900">{item.label}</p>
        </div>

        <NonConformityForm checklistId={id} itemId={itemId} />
      </main>
    </div>
  );
}
