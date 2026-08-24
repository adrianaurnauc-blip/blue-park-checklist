import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AppHeader } from "@/components/AppHeader";
import { Card } from "@/components/ui/Card";
import { CHECKLIST_TYPE_LABELS } from "@/lib/labels";
import type { ChecklistType } from "@prisma/client";
import {
  createArea,
  createPost,
  createCategory,
  createItem,
  createUser,
  toggleArea,
  togglePost,
  toggleCategory,
  toggleItem,
  toggleUser,
} from "./actions";

function CategoryItemsSection({
  type,
  categories,
  items,
}: {
  type: ChecklistType;
  categories: { id: string; name: string; active: boolean }[];
  items: { id: string; label: string; active: boolean; category: { name: string } }[];
}) {
  return (
    <>
      <details className="group">
        <summary className="cursor-pointer font-bold text-brand-900 py-2">
          Categorias — {CHECKLIST_TYPE_LABELS[type]} ({categories.length})
        </summary>
        <Card className="p-4 flex flex-col gap-3">
          <form action={createCategory} className="flex gap-2">
            <input type="hidden" name="type" value={type} />
            <input
              name="name"
              required
              placeholder="Nome da categoria"
              className="flex-1 rounded-lg border-2 border-brand-200 px-3 py-2"
            />
            <button className="rounded-lg bg-brand-600 text-white font-semibold px-4 py-2 text-sm">
              Adicionar
            </button>
          </form>
          <ul className="flex flex-col gap-2 max-h-96 overflow-y-auto">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between border-b border-brand-50 pb-2">
                <span className="text-sm text-brand-900">{c.name}</span>
                <ToggleForm action={toggleCategory.bind(null, c.id)} active={c.active} />
              </li>
            ))}
          </ul>
        </Card>
      </details>

      <details className="group">
        <summary className="cursor-pointer font-bold text-brand-900 py-2">
          Itens — {CHECKLIST_TYPE_LABELS[type]} ({items.length})
        </summary>
        <Card className="p-4 flex flex-col gap-3">
          <form action={createItem} className="flex flex-col sm:flex-row gap-2">
            <select name="categoryId" required className="rounded-lg border-2 border-brand-200 px-3 py-2 bg-white">
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              name="label"
              required
              placeholder="Descrição do item"
              className="flex-1 rounded-lg border-2 border-brand-200 px-3 py-2"
            />
            <button className="rounded-lg bg-brand-600 text-white font-semibold px-4 py-2 text-sm">
              Adicionar
            </button>
          </form>
          <ul className="flex flex-col gap-2 max-h-96 overflow-y-auto">
            {items.map((i) => (
              <li key={i.id} className="flex items-center justify-between border-b border-brand-50 pb-2">
                <span className="text-sm text-brand-900">{i.label} <span className="text-brand-500">— {i.category.name}</span></span>
                <ToggleForm action={toggleItem.bind(null, i.id)} active={i.active} />
              </li>
            ))}
          </ul>
        </Card>
      </details>
    </>
  );
}

function ToggleForm({
  action,
  active,
}: {
  action: () => Promise<void>;
  active: boolean;
}) {
  return (
    <form action={action}>
      <button
        type="submit"
        className={`text-xs font-semibold rounded-full px-3 py-1 border ${
          active
            ? "bg-success-bg text-success border-emerald-300"
            : "bg-slate-100 text-slate-500 border-slate-300"
        }`}
      >
        {active ? "Ativo" : "Inativo"}
      </button>
    </form>
  );
}

export default async function AdminPage() {
  const session = await auth();
  const user = session!.user;

  const [areas, posts, categories, items, users] = await Promise.all([
    prisma.area.findMany({ orderBy: { name: "asc" } }),
    prisma.post.findMany({ orderBy: { name: "asc" }, include: { area: true } }),
    prisma.checklistCategory.findMany({ orderBy: { order: "asc" } }),
    prisma.checklistItem.findMany({ orderBy: { order: "asc" }, include: { category: true } }),
    prisma.user.findMany({ orderBy: { name: "asc" } }),
  ]);

  const guardCategories = categories.filter((c) => c.type === "GUARDA_VIDAS");
  const liderCategories = categories.filter((c) => c.type === "LIDER_ABERTURA");
  const guardItems = items.filter((i) => i.category.type === "GUARDA_VIDAS");
  const liderItems = items.filter((i) => i.category.type === "LIDER_ABERTURA");

  return (
    <div className="flex-1 flex flex-col bg-background">
      <AppHeader userName={user.name} backHref="/painel" title="Administração" />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 flex flex-col gap-4">
        <p className="text-sm text-brand-600">
          Cadastre áreas, postos, categorias, itens do checklist e usuários.
          Desativar um item preserva todo o histórico já registrado.
        </p>

        <details open className="group">
          <summary className="cursor-pointer font-bold text-brand-900 py-2">
            Áreas ({areas.length})
          </summary>
          <Card className="p-4 flex flex-col gap-3">
            <form action={createArea} className="flex gap-2">
              <input
                name="name"
                required
                placeholder="Nome da área (ex: Piscina Ondas)"
                className="flex-1 rounded-lg border-2 border-brand-200 px-3 py-2"
              />
              <button className="rounded-lg bg-brand-600 text-white font-semibold px-4 py-2 text-sm">
                Adicionar
              </button>
            </form>
            <ul className="flex flex-col gap-2">
              {areas.map((a) => (
                <li key={a.id} className="flex items-center justify-between border-b border-brand-50 pb-2">
                  <span className="text-sm text-brand-900">{a.name}</span>
                  <ToggleForm action={toggleArea.bind(null, a.id)} active={a.active} />
                </li>
              ))}
            </ul>
          </Card>
        </details>

        <details className="group">
          <summary className="cursor-pointer font-bold text-brand-900 py-2">
            Postos ({posts.length})
          </summary>
          <Card className="p-4 flex flex-col gap-3">
            <form action={createPost} className="flex flex-col sm:flex-row gap-2">
              <select name="areaId" required className="rounded-lg border-2 border-brand-200 px-3 py-2 bg-white">
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
              <input
                name="name"
                required
                placeholder="Nome do posto (ex: Posto 1)"
                className="flex-1 rounded-lg border-2 border-brand-200 px-3 py-2"
              />
              <button className="rounded-lg bg-brand-600 text-white font-semibold px-4 py-2 text-sm">
                Adicionar
              </button>
            </form>
            <ul className="flex flex-col gap-2">
              {posts.map((p) => (
                <li key={p.id} className="flex items-center justify-between border-b border-brand-50 pb-2">
                  <span className="text-sm text-brand-900">{p.name} <span className="text-brand-500">— {p.area.name}</span></span>
                  <ToggleForm action={togglePost.bind(null, p.id)} active={p.active} />
                </li>
              ))}
            </ul>
          </Card>
        </details>

        <CategoryItemsSection
          type="GUARDA_VIDAS"
          categories={guardCategories}
          items={guardItems}
        />
        <CategoryItemsSection
          type="LIDER_ABERTURA"
          categories={liderCategories}
          items={liderItems}
        />

        <details className="group">
          <summary className="cursor-pointer font-bold text-brand-900 py-2">
            Usuários ({users.length})
          </summary>
          <Card className="p-4 flex flex-col gap-3">
            <form action={createUser} className="flex flex-col gap-2">
              <input name="name" required placeholder="Nome completo" className="rounded-lg border-2 border-brand-200 px-3 py-2" />
              <input name="email" type="email" required placeholder="E-mail" className="rounded-lg border-2 border-brand-200 px-3 py-2" />
              <input name="password" type="password" required minLength={8} placeholder="Senha provisória (mín. 8 caracteres)" className="rounded-lg border-2 border-brand-200 px-3 py-2" />
              <select name="role" className="rounded-lg border-2 border-brand-200 px-3 py-2 bg-white">
                <option value="GUARDA_VIDAS">Guarda-Vidas</option>
                <option value="LIDERANCA">Liderança</option>
              </select>
              <button className="rounded-lg bg-brand-600 text-white font-semibold px-4 py-2 text-sm">
                Cadastrar Usuário
              </button>
            </form>
            <ul className="flex flex-col gap-2">
              {users.map((u) => (
                <li key={u.id} className="flex items-center justify-between border-b border-brand-50 pb-2">
                  <span className="text-sm text-brand-900">
                    {u.name} <span className="text-brand-500">— {u.email} ({u.role === "LIDERANCA" ? "Liderança" : "Guarda-Vidas"})</span>
                  </span>
                  <ToggleForm action={toggleUser.bind(null, u.id)} active={u.active} />
                </li>
              ))}
            </ul>
          </Card>
        </details>
      </main>
    </div>
  );
}
