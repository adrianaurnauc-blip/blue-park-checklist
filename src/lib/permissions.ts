import { auth } from "@/auth";
import type { Role } from "@prisma/client";

export class UnauthorizedError extends Error {
  constructor(message = "Não autenticado.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor(message = "Sem permissão para esta ação.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

/**
 * Garante que existe uma sessão autenticada. Toda Server Action de escrita
 * deve chamar isto — validar permissão só na interface não é suficiente.
 */
export async function requireSession() {
  const session = await auth();
  if (!session?.user) throw new UnauthorizedError();
  return session;
}

export async function requireRole(role: Role) {
  const session = await requireSession();
  if (session.user.role !== role) throw new ForbiddenError();
  return session;
}

export async function requireLeadership() {
  return requireRole("LIDERANCA");
}
