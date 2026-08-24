import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AppHeader } from "@/components/AppHeader";
import { Card } from "@/components/ui/Card";
import { PriorityBadge, StatusBadge } from "@/components/ui/Badges";

export default async function MyOccurrencesPage() {
  const session = await auth();
  const user = session!.user;

  const occurrences = await prisma.nonConformity.findMany({
    where: { createdById: user.id },
    orderBy: { createdAt: "desc" },
    include: { item: true },
  });

  return (
    <div className="flex-1 flex flex-col bg-background">
      <AppHeader userName={user.name} backHref="/" title="Minhas Ocorrências" />
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-6 flex flex-col gap-3">
        {occurrences.length === 0 && (
          <Card className="p-6 text-center text-sm text-brand-600">
            Você ainda não registrou nenhuma não conformidade.
          </Card>
        )}
        {occurrences.map((occ) => (
          <Link key={occ.id} href={`/ocorrencias/${occ.code}`}>
            <Card className="p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand-800">{occ.code}</span>
                <span className="text-xs text-brand-500">
                  {occ.createdAt.toLocaleDateString("pt-BR")}
                </span>
              </div>
              <p className="text-sm font-medium text-brand-900">{occ.item.label}</p>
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
      </main>
    </div>
  );
}
