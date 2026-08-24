"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession, requireLeadership } from "@/lib/permissions";
import { nextSequenceCode } from "@/lib/sequence";
import { logAudit } from "@/lib/audit";
import { savePhoto } from "@/lib/storage";
import type { ChecklistType } from "@prisma/client";

export async function startChecklist(formData: FormData) {
  const session = await requireSession();

  const areaId = String(formData.get("areaId") ?? "");
  const postId = String(formData.get("postId") ?? "");
  const shift = String(formData.get("shift") ?? "");

  if (!areaId || !postId || !shift) {
    throw new Error("Preencha área, posto e turno para iniciar o checklist.");
  }

  const post = await prisma.post.findFirst({
    where: { id: postId, areaId, active: true },
  });
  if (!post) throw new Error("Posto inválido para a área selecionada.");

  const code = await nextSequenceCode("CL");

  const checklist = await prisma.checklist.create({
    data: {
      code,
      type: "GUARDA_VIDAS",
      userId: session.user.id,
      areaId,
      postId,
      shift,
    },
  });

  await logAudit({
    entityType: "Checklist",
    entityId: checklist.id,
    action: "CREATE",
    userId: session.user.id,
    newValue: code,
  });

  redirect(`/checklist/${checklist.id}`);
}

/**
 * Inicia o Checklist de Abertura do Líder de Operações — cobre o parque
 * inteiro (sem área/posto), sempre no turno de abertura.
 */
export async function startLeaderChecklist() {
  const session = await requireLeadership();

  const code = await nextSequenceCode("CL");

  const checklist = await prisma.checklist.create({
    data: {
      code,
      type: "LIDER_ABERTURA",
      userId: session.user.id,
      shift: "Abertura",
    },
  });

  await logAudit({
    entityType: "Checklist",
    entityId: checklist.id,
    action: "CREATE",
    userId: session.user.id,
    newValue: code,
  });

  redirect(`/checklist/${checklist.id}`);
}

async function getOwnedChecklist(checklistId: string, userId: string, role: string) {
  const checklist = await prisma.checklist.findUnique({
    where: { id: checklistId },
  });
  if (!checklist) throw new Error("Checklist não encontrado.");
  if (checklist.userId !== userId && role !== "LIDERANCA") {
    throw new Error("Você não tem permissão para alterar este checklist.");
  }
  return checklist;
}

async function countActiveItemsForType(type: ChecklistType) {
  return prisma.checklistItem.count({
    where: { active: true, category: { type, active: true } },
  });
}

/**
 * Marca um item como CONFORME ou NÃO APLICÁVEL (N/A). NÃO CONFORME nunca
 * passa por aqui — sempre abre o formulário de não conformidade.
 */
export async function markResponse(
  checklistId: string,
  itemId: string,
  result: "CONFORME" | "NAO_APLICAVEL"
) {
  const session = await requireSession();
  const checklist = await getOwnedChecklist(
    checklistId,
    session.user.id,
    session.user.role
  );
  if (checklist.status !== "EM_ANDAMENTO") {
    throw new Error("Este checklist já foi concluído.");
  }
  if (result === "NAO_APLICAVEL" && checklist.type !== "LIDER_ABERTURA") {
    throw new Error("Opção Não Aplicável não disponível para este checklist.");
  }

  const existing = await prisma.checklistResponse.findUnique({
    where: { checklistId_itemId: { checklistId, itemId } },
  });

  if (existing) {
    // Se havia uma não conformidade registrada para este item, ela permanece
    // no histórico (nunca é apagada) — apenas não é mais o estado atual do item.
    await prisma.checklistResponse.update({
      where: { id: existing.id },
      data: { result, respondedAt: new Date() },
    });
  } else {
    await prisma.checklistResponse.create({
      data: { checklistId, itemId, result },
    });
  }

  revalidatePath(`/checklist/${checklistId}`);
}

export async function finishChecklist(checklistId: string, formData?: FormData) {
  const session = await requireSession();
  const checklist = await getOwnedChecklist(
    checklistId,
    session.user.id,
    session.user.role
  );
  if (checklist.status !== "EM_ANDAMENTO") {
    redirect(`/checklist/${checklistId}/concluido`);
  }

  const totalItems = await countActiveItemsForType(checklist.type);
  const totalResponses = await prisma.checklistResponse.count({
    where: { checklistId },
  });

  if (totalResponses < totalItems) {
    throw new Error(
      "Ainda há itens sem resposta. Responda todos os itens antes de finalizar."
    );
  }

  const generalNotes = formData
    ? String(formData.get("generalNotes") ?? "").trim() || null
    : undefined;

  await prisma.checklist.update({
    where: { id: checklistId },
    data: {
      status: "CONCLUIDO",
      endTime: new Date(),
      ...(generalNotes !== undefined ? { generalNotes } : {}),
    },
  });

  await logAudit({
    entityType: "Checklist",
    entityId: checklistId,
    action: "FINISH",
    userId: session.user.id,
  });

  redirect(`/checklist/${checklistId}/concluido`);
}

export async function createNonConformity(
  checklistId: string,
  itemId: string,
  formData: FormData
) {
  const session = await requireSession();
  const checklist = await getOwnedChecklist(
    checklistId,
    session.user.id,
    session.user.role
  );
  if (checklist.status !== "EM_ANDAMENTO") {
    throw new Error("Este checklist já foi concluído.");
  }

  const item = await prisma.checklistItem.findUnique({ where: { id: itemId } });
  if (!item) throw new Error("Item de checklist inválido.");

  const description = String(formData.get("description") ?? "").trim();
  if (!description) {
    throw new Error("A descrição do problema é obrigatória.");
  }

  const immediateRisk = formData.get("immediateRisk") === "SIM" ? "SIM" : "NAO";
  const needsMaintenance =
    formData.get("needsMaintenance") === "SIM" ? "SIM" : "NAO";
  const isolationRaw = String(formData.get("isolation") ?? "NAO_SE_APLICA");
  const isolation = (["SIM", "NAO", "NAO_SE_APLICA"].includes(isolationRaw)
    ? isolationRaw
    : "NAO_SE_APLICA") as "SIM" | "NAO" | "NAO_SE_APLICA";
  const isolationNote = String(formData.get("isolationNote") ?? "").trim() || null;
  const observations = String(formData.get("observations") ?? "").trim() || null;

  const photos = formData
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0);

  const result = await prisma.$transaction(async (tx) => {
    const existing = await tx.checklistResponse.findUnique({
      where: { checklistId_itemId: { checklistId, itemId } },
    });

    const response = existing
      ? await tx.checklistResponse.update({
          where: { id: existing.id },
          data: { result: "NAO_CONFORME", respondedAt: new Date() },
        })
      : await tx.checklistResponse.create({
          data: { checklistId, itemId, result: "NAO_CONFORME" },
        });

    const code = await (async () => {
      const year = new Date().getFullYear();
      const key = `NC-${year}`;
      const counter = await tx.sequenceCounter.upsert({
        where: { key },
        create: { key, value: 1 },
        update: { value: { increment: 1 } },
      });
      return `NC-${year}-${String(counter.value).padStart(6, "0")}`;
    })();

    const nc = await tx.nonConformity.create({
      data: {
        code,
        checklistResponseId: response.id,
        checklistId,
        itemId,
        description,
        immediateRisk,
        needsMaintenance,
        isolation,
        isolationNote,
        observations,
        createdById: session.user.id,
      },
    });

    return nc;
  });

  for (const photo of photos) {
    const url = await savePhoto(photo);
    await prisma.photo.create({ data: { nonConformityId: result.id, url } });
  }

  await logAudit({
    entityType: "NonConformity",
    entityId: result.id,
    action: "CREATE",
    userId: session.user.id,
    newValue: result.code,
  });

  revalidatePath(`/checklist/${checklistId}`);
  redirect(`/checklist/${checklistId}`);
}
