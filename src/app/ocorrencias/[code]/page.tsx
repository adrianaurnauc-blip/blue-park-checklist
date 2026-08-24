import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AppHeader } from "@/components/AppHeader";
import { Card } from "@/components/ui/Card";
import { PriorityBadge, StatusBadge } from "@/components/ui/Badges";
import { OccurrenceLeadershipForm } from "./OccurrenceLeadershipForm";
import { getInfraspeakManualUrl } from "@/lib/integrations/infraspeak";
import { CHECKLIST_TYPE_LABELS } from "@/lib/labels";

export default async function OccurrenceDetailPage({
  params,
}: PageProps<"/ocorrencias/[code]">) {
  const { code } = await params;
  const session = await auth();
  const user = session!.user;

  const occurrence = await prisma.nonConformity.findUnique({
    where: { code },
    include: {
      item: { include: { category: true } },
      checklistResponse: { include: { checklist: { include: { area: true, post: true, user: true } } } },
      photos: true,
      createdBy: true,
      analyzedBy: true,
      closedBy: true,
    },
  });
  if (!occurrence) notFound();

  const isOwner = occurrence.createdById === user.id;
  const isLeadership = user.role === "LIDERANCA";
  if (!isOwner && !isLeadership) redirect("/");

  const checklist = occurrence.checklistResponse.checklist;

  const auditLogs = await prisma.auditLog.findMany({
    where: { entityType: "NonConformity", entityId: occurrence.id },
    include: { user: true },
    orderBy: { createdAt: "asc" },
  });

  const infraspeakUrl = getInfraspeakManualUrl();

  return (
    <div className="flex-1 flex flex-col bg-background">
      <AppHeader
        userName={user.name}
        backHref={isLeadership ? "/painel" : "/minhas-ocorrencias"}
        title={occurrence.code}
      />
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-6 flex flex-col gap-5">
        <div className="flex items-center gap-2 flex-wrap">
          <PriorityBadge priority={occurrence.priority} />
          <StatusBadge status={occurrence.status} />
          {occurrence.immediateRisk === "SIM" && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border bg-red-700 text-white border-red-900">
              ⚠ RISCO IMEDIATO
            </span>
          )}
        </div>

        <Card className="p-4 flex flex-col gap-1 text-sm text-brand-800">
          <p><strong>Checklist:</strong> {CHECKLIST_TYPE_LABELS[checklist.type]}</p>
          <p><strong>Item não conforme:</strong> {occurrence.item.label}</p>
          <p><strong>Categoria:</strong> {occurrence.item.category.name}</p>
          {checklist.area && checklist.post && (
            <p><strong>Área/Posto:</strong> {checklist.area.name} — {checklist.post.name}</p>
          )}
          <p><strong>Responsável pelo checklist:</strong> {checklist.user.name}</p>
          <p><strong>Data:</strong> {occurrence.createdAt.toLocaleDateString("pt-BR")} às {occurrence.createdAt.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</p>
        </Card>

        <Card className="p-4 flex flex-col gap-2 text-sm">
          <div>
            <p className="font-semibold text-brand-900">Descrição do problema</p>
            <p className="text-brand-700">{occurrence.description}</p>
          </div>
          {occurrence.observations && (
            <div>
              <p className="font-semibold text-brand-900">Observações</p>
              <p className="text-brand-700">{occurrence.observations}</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <p><strong>Risco imediato:</strong> {occurrence.immediateRisk === "SIM" ? "Sim" : "Não"}</p>
            <p><strong>Necessita manutenção:</strong> {occurrence.needsMaintenance === "SIM" ? "Sim" : "Não"}</p>
          </div>
          <p>
            <strong>Isolado:</strong>{" "}
            {occurrence.isolation === "SIM" ? "Sim" : occurrence.isolation === "NAO" ? "Não" : "Não se aplica"}
          </p>
          {occurrence.isolationNote && (
            <p className="text-brand-700 text-xs">{occurrence.isolationNote}</p>
          )}
        </Card>

        {occurrence.photos.length > 0 && (
          <Card className="p-4">
            <p className="font-semibold text-brand-900 text-sm mb-2">Fotografias</p>
            <div className="flex gap-2 flex-wrap">
              {occurrence.photos.map((photo) => (
                <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element -- arquivo enviado pelo usuário e servido de public/uploads, fora do pipeline do next/image */}
                  <img
                    src={photo.url}
                    alt="Foto da não conformidade"
                    className="h-24 w-24 object-cover rounded-lg border border-brand-200"
                  />
                </a>
              ))}
            </div>
          </Card>
        )}

        <Card className="p-4 flex flex-col gap-1 text-sm text-brand-800">
          <p className="font-semibold text-brand-900">Análise e providências</p>
          <p><strong>Responsável pela análise:</strong> {occurrence.analyzedBy?.name ?? "Aguardando análise"}</p>
          {occurrence.analyzedAt && (
            <p><strong>Data da análise:</strong> {occurrence.analyzedAt.toLocaleString("pt-BR")}</p>
          )}
          {occurrence.priorityJustification && (
            <p><strong>Justificativa da prioridade:</strong> {occurrence.priorityJustification}</p>
          )}
          {occurrence.leadershipNotes && (
            <p><strong>Observações da liderança:</strong> {occurrence.leadershipNotes}</p>
          )}
          <p><strong>Nº chamado Infraspeak:</strong> {occurrence.infraspeakTicketNumber ?? "—"}</p>
          {occurrence.infraspeakOpenedAt && (
            <p><strong>Chamado aberto em:</strong> {occurrence.infraspeakOpenedAt.toLocaleString("pt-BR")}</p>
          )}
          {occurrence.closedBy && (
            <p><strong>Encerrada por:</strong> {occurrence.closedBy.name} em {occurrence.closedAt?.toLocaleString("pt-BR")}</p>
          )}
        </Card>

        {isLeadership ? (
          <OccurrenceLeadershipForm
            code={occurrence.code}
            currentPriority={occurrence.priority}
            currentStatus={occurrence.status}
            currentTicket={occurrence.infraspeakTicketNumber}
            currentNotes={occurrence.leadershipNotes}
            currentJustification={occurrence.priorityJustification}
            infraspeakUrl={infraspeakUrl}
          />
        ) : (
          <div className="rounded-lg border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-700">
            Esta ocorrência está sob análise da liderança. Você poderá
            acompanhar o status e a resolução por aqui, mas apenas a
            liderança pode alterar prioridade e status.
          </div>
        )}

        <Card className="p-4">
          <p className="font-semibold text-brand-900 text-sm mb-2">
            Histórico de alterações
          </p>
          <ul className="flex flex-col gap-2 text-xs text-brand-700">
            <li>
              <strong>{occurrence.createdAt.toLocaleString("pt-BR")}</strong> —
              Ocorrência criada por {occurrence.createdBy.name}
            </li>
            {auditLogs
              .filter((log) => log.action !== "CREATE")
              .map((log) => (
                <li key={log.id}>
                  <strong>{log.createdAt.toLocaleString("pt-BR")}</strong> —{" "}
                  {log.user?.name ?? "Sistema"} alterou{" "}
                  <em>{log.field ?? log.action}</em>
                  {log.oldValue || log.newValue
                    ? `: "${log.oldValue ?? "—"}" → "${log.newValue ?? "—"}"`
                    : ""}
                </li>
              ))}
          </ul>
        </Card>
      </main>
    </div>
  );
}
