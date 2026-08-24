"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireLeadership } from "@/lib/permissions";
import { logAudit } from "@/lib/audit";
import type { ChecklistType, Role } from "@prisma/client";

function revalidateAdmin() {
  revalidatePath("/admin");
  revalidatePath("/checklist/novo");
  revalidatePath("/painel");
}

// --- Áreas ---------------------------------------------------------------

export async function createArea(formData: FormData) {
  const session = await requireLeadership();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Informe o nome da área.");
  const area = await prisma.area.create({ data: { name } });
  await logAudit({ entityType: "Area", entityId: area.id, action: "CREATE", userId: session.user.id, newValue: name });
  revalidateAdmin();
}

export async function toggleArea(id: string) {
  const session = await requireLeadership();
  const area = await prisma.area.findUniqueOrThrow({ where: { id } });
  await prisma.area.update({ where: { id }, data: { active: !area.active } });
  await logAudit({
    entityType: "Area",
    entityId: id,
    action: "TOGGLE_ACTIVE",
    userId: session.user.id,
    oldValue: String(area.active),
    newValue: String(!area.active),
  });
  revalidateAdmin();
}

// --- Postos ---------------------------------------------------------------

export async function createPost(formData: FormData) {
  const session = await requireLeadership();
  const name = String(formData.get("name") ?? "").trim();
  const areaId = String(formData.get("areaId") ?? "");
  if (!name || !areaId) throw new Error("Informe o nome do posto e a área.");
  const post = await prisma.post.create({ data: { name, areaId } });
  await logAudit({ entityType: "Post", entityId: post.id, action: "CREATE", userId: session.user.id, newValue: name });
  revalidateAdmin();
}

export async function togglePost(id: string) {
  const session = await requireLeadership();
  const post = await prisma.post.findUniqueOrThrow({ where: { id } });
  await prisma.post.update({ where: { id }, data: { active: !post.active } });
  await logAudit({
    entityType: "Post",
    entityId: id,
    action: "TOGGLE_ACTIVE",
    userId: session.user.id,
    oldValue: String(post.active),
    newValue: String(!post.active),
  });
  revalidateAdmin();
}

// --- Categorias -------------------------------------------------------------

export async function createCategory(formData: FormData) {
  const session = await requireLeadership();
  const name = String(formData.get("name") ?? "").trim();
  const type = (String(formData.get("type") ?? "GUARDA_VIDAS") as ChecklistType);
  if (!name) throw new Error("Informe o nome da categoria.");
  const count = await prisma.checklistCategory.count({ where: { type } });
  const category = await prisma.checklistCategory.create({ data: { name, type, order: count } });
  await logAudit({ entityType: "ChecklistCategory", entityId: category.id, action: "CREATE", userId: session.user.id, newValue: name });
  revalidateAdmin();
}

export async function toggleCategory(id: string) {
  const session = await requireLeadership();
  const category = await prisma.checklistCategory.findUniqueOrThrow({ where: { id } });
  await prisma.checklistCategory.update({ where: { id }, data: { active: !category.active } });
  await logAudit({
    entityType: "ChecklistCategory",
    entityId: id,
    action: "TOGGLE_ACTIVE",
    userId: session.user.id,
    oldValue: String(category.active),
    newValue: String(!category.active),
  });
  revalidateAdmin();
}

// --- Itens de checklist -----------------------------------------------------

export async function createItem(formData: FormData) {
  const session = await requireLeadership();
  const label = String(formData.get("label") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  if (!label || !categoryId) throw new Error("Informe o item e a categoria.");
  const count = await prisma.checklistItem.count({ where: { categoryId } });
  const item = await prisma.checklistItem.create({ data: { label, categoryId, order: count } });
  await logAudit({ entityType: "ChecklistItem", entityId: item.id, action: "CREATE", userId: session.user.id, newValue: label });
  revalidateAdmin();
}

export async function toggleItem(id: string) {
  const session = await requireLeadership();
  const item = await prisma.checklistItem.findUniqueOrThrow({ where: { id } });
  await prisma.checklistItem.update({ where: { id }, data: { active: !item.active } });
  await logAudit({
    entityType: "ChecklistItem",
    entityId: id,
    action: "TOGGLE_ACTIVE",
    userId: session.user.id,
    oldValue: String(item.active),
    newValue: String(!item.active),
  });
  revalidateAdmin();
}

// --- Usuários ---------------------------------------------------------------

export async function createUser(formData: FormData) {
  const session = await requireLeadership();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "GUARDA_VIDAS") as Role;

  if (!name || !email || !password) {
    throw new Error("Preencha nome, e-mail e senha.");
  }
  if (password.length < 8) {
    throw new Error("A senha deve ter pelo menos 8 caracteres.");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("Já existe um usuário com este e-mail.");

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, role },
  });
  await logAudit({ entityType: "User", entityId: user.id, action: "CREATE", userId: session.user.id, newValue: `${name} (${role})` });
  revalidateAdmin();
}

export async function toggleUser(id: string) {
  const session = await requireLeadership();
  if (id === session.user.id) throw new Error("Você não pode desativar seu próprio usuário.");
  const target = await prisma.user.findUniqueOrThrow({ where: { id } });
  await prisma.user.update({ where: { id }, data: { active: !target.active } });
  await logAudit({
    entityType: "User",
    entityId: id,
    action: "TOGGLE_ACTIVE",
    userId: session.user.id,
    oldValue: String(target.active),
    newValue: String(!target.active),
  });
  revalidateAdmin();
}
