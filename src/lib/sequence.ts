import { prisma } from "@/lib/prisma";

/**
 * Gera números sequenciais únicos por ano, ex: NC-2026-000001, CL-2026-000001.
 * Usa uma tabela contadora dedicada com upsert atômico para evitar colisões.
 */
export async function nextSequenceCode(prefix: "NC" | "CL"): Promise<string> {
  const year = new Date().getFullYear();
  const key = `${prefix}-${year}`;

  const counter = await prisma.sequenceCounter.upsert({
    where: { key },
    create: { key, value: 1 },
    update: { value: { increment: 1 } },
  });

  const sequential = String(counter.value).padStart(6, "0");
  return `${prefix}-${year}-${sequential}`;
}
