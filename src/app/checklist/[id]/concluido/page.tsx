import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AppHeader } from "@/components/AppHeader";
import { LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CHECKLIST_TYPE_LABELS } from "@/lib/labels";

export default async function ChecklistDonePage({
  params,
}: PageProps<"/checklist/[id]/concluido">) {
  const { id } = await params;
  const session = await auth();
  const user = session!.user;

  const checklist = await prisma.checklist.findUnique({
    where: { id },
    include: {
      area: true,
      post: true,
      responses: { include: { nonConformity: true, item: true } },
    },
  });
  if (!checklist) notFound();
  if (checklist.userId !== user.id && user.role !== "LIDERANCA") redirect("/");
  if (checklist.status !== "CONCLUIDO") redirect(`/checklist/${id}`);

  const totalItems = checklist.responses.length;
  const nonConformities = checklist.responses.filter(
    (r) => r.result === "NAO_CONFORME"
  );

  return (
    <div className="flex-1 flex flex-col bg-background">
      <AppHeader userName={user.name} backHref="/" title="Checklist Concluído" />
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-8 flex flex-col gap-6 items-center text-center">
        <div className="h-20 w-20 rounded-full bg-success-bg border-4 border-success flex items-center justify-center text-4xl">
          ✓
        </div>
        <div>
          <h1 className="text-2xl font-bold text-brand-900">
            CHECKLIST CONCLUÍDO
          </h1>
          <p className="text-brand-700 mt-1">
            {totalItems} itens verificados.
          </p>
        </div>

        {nonConformities.length > 0 ? (
          <div className="w-full rounded-xl border-2 border-danger bg-danger-bg px-4 py-3 text-danger font-semibold">
            ATENÇÃO: {nonConformities.length}{" "}
            {nonConformities.length === 1
              ? "não conformidade foi registrada"
              : "não conformidades foram registradas"}
            .
          </div>
        ) : (
          <div className="w-full rounded-xl border-2 border-success bg-success-bg px-4 py-3 text-success font-semibold">
            Nenhuma não conformidade encontrada. Ótimo trabalho!
          </div>
        )}

        <Card className="w-full p-4 text-left text-sm text-brand-700">
          <p>
            <strong>Tipo:</strong> {CHECKLIST_TYPE_LABELS[checklist.type]}
          </p>
          <p>
            <strong>Código do checklist:</strong> {checklist.code}
          </p>
          {checklist.area && checklist.post && (
            <p>
              <strong>Área/Posto:</strong> {checklist.area.name} —{" "}
              {checklist.post.name}
            </p>
          )}
          <p>
            <strong>Início:</strong>{" "}
            {checklist.startTime.toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })}{" "}
            &nbsp;<strong>Fim:</strong>{" "}
            {checklist.endTime?.toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </Card>

        {checklist.generalNotes && (
          <Card className="w-full p-4 text-left text-sm text-brand-700">
            <p className="font-semibold text-brand-900 mb-1">
              Outras Observações
            </p>
            <p>{checklist.generalNotes}</p>
          </Card>
        )}

        {nonConformities.length > 0 && (
          <div className="w-full flex flex-col gap-2 text-left">
            {nonConformities.map(
              (r) =>
                r.nonConformity && (
                  <a
                    key={r.id}
                    href={`/ocorrencias/${r.nonConformity.code}`}
                    className="rounded-lg border border-danger bg-white px-4 py-3 flex justify-between items-center"
                  >
                    <span className="text-sm font-medium text-brand-900">
                      {r.item.label}
                    </span>
                    <span className="text-xs font-semibold text-danger">
                      {r.nonConformity.code}
                    </span>
                  </a>
                )
            )}
          </div>
        )}

        <div className="w-full flex flex-col gap-3 mt-2">
          <LinkButton
            href={
              checklist.type === "LIDER_ABERTURA"
                ? "/checklist/lider/novo"
                : "/checklist/novo"
            }
          >
            Iniciar Novo Checklist
          </LinkButton>
          <LinkButton href="/" variant="secondary">
            Voltar ao Início
          </LinkButton>
        </div>
      </main>
    </div>
  );
}
