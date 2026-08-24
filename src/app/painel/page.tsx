import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AppHeader } from "@/components/AppHeader";
import { Card } from "@/components/ui/Card";
import { PriorityBadge, StatusBadge } from "@/components/ui/Badges";
import { STATUS_LABELS, PRIORITY_LABELS, CHECKLIST_TYPE_LABELS } from "@/lib/labels";
import type { ChecklistType, OccurrenceStatus, Priority, Prisma } from "@prisma/client";

function StatTile({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-3 flex flex-col gap-0.5 ${
        highlight
          ? "bg-brand-800 border-brand-900 text-white"
          : "bg-white border-brand-100 text-brand-900"
      }`}
    >
      <span className="text-2xl font-bold">{value}</span>
      <span className={`text-xs ${highlight ? "text-brand-100" : "text-brand-600"}`}>
        {label}
      </span>
    </div>
  );
}

export default async function LeadershipPanelPage({
  searchParams,
}: PageProps<"/painel">) {
  const session = await auth();
  const user = session!.user;
  const sp = await searchParams;

  const get = (key: string) => {
    const v = sp?.[key];
    return Array.isArray(v) ? v[0] : v || "";
  };

  const dateFrom = get("dateFrom");
  const dateTo = get("dateTo");
  const checklistType = get("checklistType");
  const guardId = get("guardId");
  const areaId = get("areaId");
  const postId = get("postId");
  const categoryId = get("categoryId");
  const itemId = get("itemId");
  const priority = get("priority");
  const status = get("status");
  const needsMaintenance = get("needsMaintenance");

  const [totalChecklists, pendingChecklists, totalNC, openNC, byPriorityRaw, urgentOpen, waitingMaintenance, withTicket, resolved, closed] =
    await Promise.all([
      prisma.checklist.count({ where: { status: "CONCLUIDO" } }),
      prisma.checklist.count({ where: { status: "EM_ANDAMENTO" } }),
      prisma.nonConformity.count(),
      prisma.nonConformity.count({
        where: { status: { notIn: ["RESOLVIDA", "ENCERRADA", "CANCELADA"] } },
      }),
      prisma.nonConformity.groupBy({ by: ["priority"], _count: true }),
      prisma.nonConformity.count({
        where: {
          priority: { in: ["URGENTE", "INTERVENCAO_IMEDIATA"] },
          status: { notIn: ["RESOLVIDA", "ENCERRADA", "CANCELADA"] },
        },
      }),
      prisma.nonConformity.count({ where: { status: "AGUARDANDO_MANUTENCAO" } }),
      prisma.nonConformity.count({ where: { NOT: { infraspeakTicketNumber: null } } }),
      prisma.nonConformity.count({ where: { status: "RESOLVIDA" } }),
      prisma.nonConformity.count({ where: { status: "ENCERRADA" } }),
    ]);

  const byPriority = Object.fromEntries(
    byPriorityRaw.map((r) => [r.priority ?? "SEM_PRIORIDADE", r._count])
  ) as Record<string, number>;

  const [performers, areas, posts, categories, items] = await Promise.all([
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.area.findMany({ orderBy: { name: "asc" } }),
    prisma.post.findMany({ orderBy: { name: "asc" } }),
    prisma.checklistCategory.findMany({ orderBy: { order: "asc" } }),
    prisma.checklistItem.findMany({ orderBy: { order: "asc" } }),
  ]);

  const where: Prisma.NonConformityWhereInput = {};
  if (priority) where.priority = priority as Priority;
  if (status) where.status = status as OccurrenceStatus;
  if (needsMaintenance) where.needsMaintenance = needsMaintenance as "SIM" | "NAO";
  if (itemId) where.itemId = itemId;
  else if (categoryId) where.item = { categoryId };
  if (dateFrom || dateTo) {
    where.createdAt = {
      ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
      ...(dateTo ? { lte: new Date(`${dateTo}T23:59:59`) } : {}),
    };
  }
  if (checklistType || guardId || areaId || postId) {
    where.checklistResponse = {
      checklist: {
        ...(checklistType ? { type: checklistType as ChecklistType } : {}),
        ...(guardId ? { userId: guardId } : {}),
        ...(areaId ? { areaId } : {}),
        ...(postId ? { postId } : {}),
      },
    };
  }

  const occurrences = await prisma.nonConformity.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      item: true,
      checklistResponse: { include: { checklist: { include: { area: true, post: true, user: true } } } },
    },
  });

  return (
    <div className="flex-1 flex flex-col bg-background">
      <AppHeader userName={user.name} backHref="/" title="Painel da Liderança" />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 flex flex-col gap-6">
        <div className="flex justify-end">
          <Link
            href="/admin"
            className="text-sm font-semibold text-brand-700 underline"
          >
            ⚙ Administração
          </Link>
        </div>

        <section>
          <h2 className="text-brand-900 font-bold mb-2">Indicadores gerais</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatTile label="Checklists realizados" value={totalChecklists} />
            <StatTile label="Checklists pendentes" value={pendingChecklists} />
            <StatTile label="Total de não conformidades" value={totalNC} />
            <StatTile label="Não conformidades abertas" value={openNC} highlight />
            <StatTile label="Ocorrências urgentes" value={urgentOpen} highlight />
            <StatTile label="Aguardando manutenção" value={waitingMaintenance} />
            <StatTile label="Chamados no Infraspeak" value={withTicket} />
            <StatTile label="Resolvidas" value={resolved} />
            <StatTile label="Encerradas" value={closed} />
          </div>
        </section>

        <section>
          <h2 className="text-brand-900 font-bold mb-2">Não conformidades por prioridade</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(["MEDIO", "ALTA", "URGENTE", "INTERVENCAO_IMEDIATA"] as Priority[]).map((p) => (
              <StatTile key={p} label={PRIORITY_LABELS[p]} value={byPriority[p] ?? 0} />
            ))}
            <StatTile label="Sem classificação" value={byPriority["SEM_PRIORIDADE"] ?? 0} />
          </div>
        </section>

        <section>
          <h2 className="text-brand-900 font-bold mb-2">Filtros</h2>
          <Card className="p-4">
            <form method="get" className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              <div>
                <label className="block font-medium text-brand-800 mb-1">De</label>
                <input type="date" name="dateFrom" defaultValue={dateFrom} className="w-full rounded-lg border border-brand-200 px-2 py-2" />
              </div>
              <div>
                <label className="block font-medium text-brand-800 mb-1">Até</label>
                <input type="date" name="dateTo" defaultValue={dateTo} className="w-full rounded-lg border border-brand-200 px-2 py-2" />
              </div>
              <div>
                <label className="block font-medium text-brand-800 mb-1">Tipo de checklist</label>
                <select name="checklistType" defaultValue={checklistType} className="w-full rounded-lg border border-brand-200 px-2 py-2 bg-white">
                  <option value="">Todos</option>
                  <option value="GUARDA_VIDAS">{CHECKLIST_TYPE_LABELS.GUARDA_VIDAS}</option>
                  <option value="LIDER_ABERTURA">{CHECKLIST_TYPE_LABELS.LIDER_ABERTURA}</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-brand-800 mb-1">Realizado por</label>
                <select name="guardId" defaultValue={guardId} className="w-full rounded-lg border border-brand-200 px-2 py-2 bg-white">
                  <option value="">Todos</option>
                  {performers.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-medium text-brand-800 mb-1">Área</label>
                <select name="areaId" defaultValue={areaId} className="w-full rounded-lg border border-brand-200 px-2 py-2 bg-white">
                  <option value="">Todas</option>
                  {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-medium text-brand-800 mb-1">Posto</label>
                <select name="postId" defaultValue={postId} className="w-full rounded-lg border border-brand-200 px-2 py-2 bg-white">
                  <option value="">Todos</option>
                  {posts.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-medium text-brand-800 mb-1">Categoria</label>
                <select name="categoryId" defaultValue={categoryId} className="w-full rounded-lg border border-brand-200 px-2 py-2 bg-white">
                  <option value="">Todas</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-medium text-brand-800 mb-1">Item</label>
                <select name="itemId" defaultValue={itemId} className="w-full rounded-lg border border-brand-200 px-2 py-2 bg-white">
                  <option value="">Todos</option>
                  {items.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-medium text-brand-800 mb-1">Prioridade</label>
                <select name="priority" defaultValue={priority} className="w-full rounded-lg border border-brand-200 px-2 py-2 bg-white">
                  <option value="">Todas</option>
                  {(["MEDIO", "ALTA", "URGENTE", "INTERVENCAO_IMEDIATA"] as Priority[]).map((p) => (
                    <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-brand-800 mb-1">Status</label>
                <select name="status" defaultValue={status} className="w-full rounded-lg border border-brand-200 px-2 py-2 bg-white">
                  <option value="">Todos</option>
                  {(Object.keys(STATUS_LABELS) as OccurrenceStatus[]).map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-brand-800 mb-1">Necessita manutenção</label>
                <select name="needsMaintenance" defaultValue={needsMaintenance} className="w-full rounded-lg border border-brand-200 px-2 py-2 bg-white">
                  <option value="">Todos</option>
                  <option value="SIM">Sim</option>
                  <option value="NAO">Não</option>
                </select>
              </div>
              <div className="col-span-2 sm:col-span-4 flex gap-2 mt-1">
                <button type="submit" className="rounded-lg bg-brand-600 text-white font-semibold px-4 py-2 text-sm">
                  Filtrar
                </button>
                <Link href="/painel" className="rounded-lg border border-brand-300 text-brand-700 font-semibold px-4 py-2 text-sm">
                  Limpar
                </Link>
              </div>
            </form>
          </Card>
        </section>

        <section>
          <h2 className="text-brand-900 font-bold mb-2">
            Ocorrências ({occurrences.length})
          </h2>
          <div className="flex flex-col gap-3">
            {occurrences.length === 0 && (
              <Card className="p-6 text-center text-sm text-brand-600">
                Nenhuma ocorrência encontrada para os filtros selecionados.
              </Card>
            )}
            {occurrences.map((occ) => (
              <Link key={occ.id} href={`/ocorrencias/${occ.code}`}>
                <Card className="p-4 flex flex-col gap-2 hover:border-brand-400">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <span className="text-xs font-bold text-brand-800">{occ.code}</span>
                    <span className="text-xs text-brand-500">
                      {occ.createdAt.toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-brand-900">{occ.item.label}</p>
                  <p className="text-xs text-brand-600">
                    {occ.checklistResponse.checklist.area && occ.checklistResponse.checklist.post
                      ? `${occ.checklistResponse.checklist.area.name} — ${occ.checklistResponse.checklist.post.name} · `
                      : `${CHECKLIST_TYPE_LABELS.LIDER_ABERTURA} · `}
                    {occ.checklistResponse.checklist.user.name}
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    <PriorityBadge priority={occ.priority} />
                    <StatusBadge status={occ.status} />
                    {occ.immediateRisk === "SIM" && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border bg-red-700 text-white border-red-900">
                        ⚠ Risco
                      </span>
                    )}
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
