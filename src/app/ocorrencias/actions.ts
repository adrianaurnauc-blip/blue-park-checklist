"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireLeadership } from "@/lib/permissions";
import { logAudit } from "@/lib/audit";
import type { OccurrenceStatus, Priority } from "@prisma/client";

const STATUSES_REQUIRING_PRIORITY: OccurrenceStatus[] = [
  "AGUARDANDO_MANUTENCAO",
  "CHAMADO_ABERTO",
  "EM_EXECUCAO",
  "RESOLVIDA",
  "ENCERRADA",
];

export async function updateOccurrence(code: string, formData: FormData) {
  const session = await requireLeadership();

  const occurrence = await prisma.nonConformity.findUnique({ where: { code } });
  if (!occurrence) throw new Error("Ocorrência não encontrada.");

  const priorityRaw = String(formData.get("priority") ?? "");
  const priority = (["MEDIO", "ALTA", "URGENTE", "INTERVENCAO_IMEDIATA"].includes(
    priorityRaw
  )
    ? priorityRaw
    : null) as Priority | null;
  const priorityJustification =
    String(formData.get("priorityJustification") ?? "").trim() || null;
  const statusRaw = String(formData.get("status") ?? occurrence.status);
  const status = statusRaw as OccurrenceStatus;
  const infraspeakTicketNumber =
    String(formData.get("infraspeakTicketNumber") ?? "").trim() || null;
  const leadershipNotes =
    String(formData.get("leadershipNotes") ?? "").trim() || null;

  const effectivePriority = priority ?? occurrence.priority;

  if (STATUSES_REQUIRING_PRIORITY.includes(status) && !effectivePriority) {
    throw new Error(
      "Classifique a prioridade antes de avançar o status para manutenção/execução."
    );
  }

  if (
    effectivePriority === "INTERVENCAO_IMEDIATA" &&
    !(priorityJustification || occurrence.priorityJustification)
  ) {
    throw new Error(
      "Intervenção Imediata exige justificativa da liderança."
    );
  }

  if (
    (status === "CHAMADO_ABERTO" || status === "EM_EXECUCAO") &&
    !(infraspeakTicketNumber || occurrence.infraspeakTicketNumber)
  ) {
    throw new Error(
      "Informe o número do chamado no Infraspeak antes de marcar como Chamado Aberto/Em Execução."
    );
  }

  const data: Record<string, unknown> = {};
  const auditEntries: { field: string; oldValue: string | null; newValue: string | null }[] = [];

  if (priority && priority !== occurrence.priority) {
    data.priority = priority;
    auditEntries.push({ field: "priority", oldValue: occurrence.priority, newValue: priority });
  }
  if (priorityJustification !== null && priorityJustification !== occurrence.priorityJustification) {
    data.priorityJustification = priorityJustification;
    auditEntries.push({
      field: "priorityJustification",
      oldValue: occurrence.priorityJustification,
      newValue: priorityJustification,
    });
  }
  if (status !== occurrence.status) {
    data.status = status;
    auditEntries.push({ field: "status", oldValue: occurrence.status, newValue: status });
  }
  if (infraspeakTicketNumber !== null && infraspeakTicketNumber !== occurrence.infraspeakTicketNumber) {
    data.infraspeakTicketNumber = infraspeakTicketNumber;
    data.infraspeakOpenedAt = occurrence.infraspeakOpenedAt ?? new Date();
    auditEntries.push({
      field: "infraspeakTicketNumber",
      oldValue: occurrence.infraspeakTicketNumber,
      newValue: infraspeakTicketNumber,
    });
  }
  if (leadershipNotes !== null && leadershipNotes !== occurrence.leadershipNotes) {
    data.leadershipNotes = leadershipNotes;
    auditEntries.push({
      field: "leadershipNotes",
      oldValue: occurrence.leadershipNotes,
      newValue: leadershipNotes,
    });
  }

  if (!occurrence.analyzedById && (priority || status !== "NOVA")) {
    data.analyzedById = session.user.id;
    data.analyzedAt = new Date();
  }

  if (status === "ENCERRADA" && occurrence.status !== "ENCERRADA") {
    data.closedById = session.user.id;
    data.closedAt = new Date();
  }

  if (Object.keys(data).length === 0) {
    return;
  }

  await prisma.nonConformity.update({ where: { id: occurrence.id }, data });

  for (const entry of auditEntries) {
    await logAudit({
      entityType: "NonConformity",
      entityId: occurrence.id,
      action: "UPDATE",
      field: entry.field,
      oldValue: entry.oldValue,
      newValue: entry.newValue,
      userId: session.user.id,
    });
  }

  revalidatePath(`/ocorrencias/${code}`);
  revalidatePath("/painel");
}
