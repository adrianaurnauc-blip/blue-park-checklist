import { prisma } from "@/lib/prisma";

interface AuditEntry {
  entityType: string;
  entityId: string;
  action: string;
  field?: string;
  oldValue?: string | null;
  newValue?: string | null;
  userId?: string | null;
}

/**
 * Registra uma entrada no log de auditoria. Nunca lança erro para não
 * interromper a operação principal — falha de auditoria é registrada no console.
 */
export async function logAudit(entry: AuditEntry): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        entityType: entry.entityType,
        entityId: entry.entityId,
        action: entry.action,
        field: entry.field,
        oldValue: entry.oldValue ?? null,
        newValue: entry.newValue ?? null,
        userId: entry.userId ?? null,
      },
    });
  } catch (err) {
    console.error("Falha ao registrar log de auditoria:", err);
  }
}
