import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AppHeader } from "@/components/AppHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { CHECKLIST_TYPE_LABELS } from "@/lib/labels";
import { ChecklistItemRow } from "./ChecklistItemRow";
import { FinishBar } from "./FinishBar";

export default async function ChecklistExecutionPage({
  params,
}: PageProps<"/checklist/[id]">) {
  const { id } = await params;
  const session = await auth();
  const user = session!.user;

  const checklist = await prisma.checklist.findUnique({
    where: { id },
    include: { area: true, post: true },
  });
  if (!checklist) notFound();
  if (checklist.userId !== user.id && user.role !== "LIDERANCA") {
    redirect("/");
  }
  if (checklist.status === "CONCLUIDO") {
    redirect(`/checklist/${id}/concluido`);
  }

  const isLiderChecklist = checklist.type === "LIDER_ABERTURA";

  const [categories, responses] = await Promise.all([
    prisma.checklistCategory.findMany({
      where: { active: true, type: checklist.type },
      orderBy: { order: "asc" },
      include: {
        items: { where: { active: true }, orderBy: { order: "asc" } },
      },
    }),
    prisma.checklistResponse.findMany({
      where: { checklistId: id },
      include: { nonConformity: true },
    }),
  ]);

  const responseByItem = new Map(responses.map((r) => [r.itemId, r]));
  const totalItems = categories.reduce((acc, c) => acc + c.items.length, 0);
  const totalAnswered = responses.length;

  return (
    <div className="flex-1 flex flex-col bg-background pb-28">
      <AppHeader
        userName={user.name}
        backHref="/"
        title={
          isLiderChecklist ? "Inspeção de Abertura" : "Inspeção em andamento"
        }
      />
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-5 flex flex-col gap-6">
        <div className="text-sm text-brand-700 bg-brand-50 border border-brand-100 rounded-lg px-3 py-2">
          <p>
            <strong>Tipo:</strong> {CHECKLIST_TYPE_LABELS[checklist.type]}
          </p>
          <p>
            <strong>Código:</strong> {checklist.code}
          </p>
          {checklist.area && checklist.post && (
            <p>
              <strong>Área/Posto:</strong> {checklist.area.name} —{" "}
              {checklist.post.name}
            </p>
          )}
          <p>
            <strong>Turno:</strong> {checklist.shift}
          </p>
        </div>

        <ProgressBar done={totalAnswered} total={totalItems} />

        {categories.map((category) => (
          <section key={category.id}>
            <h2 className="text-brand-900 font-bold text-base mb-2">
              {category.name}
            </h2>
            <div className="flex flex-col gap-3">
              {category.items.map((item) => {
                const response = responseByItem.get(item.id);
                return (
                  <ChecklistItemRow
                    key={item.id}
                    checklistId={id}
                    itemId={item.id}
                    label={item.label}
                    result={response?.result ?? null}
                    nonConformityCode={response?.nonConformity?.code ?? null}
                    allowNaoAplicavel={isLiderChecklist}
                  />
                );
              })}
            </div>
          </section>
        ))}

        <FinishBar
          checklistId={id}
          totalItems={totalItems}
          totalAnswered={totalAnswered}
          showGeneralNotes={isLiderChecklist}
        />
      </main>
    </div>
  );
}
