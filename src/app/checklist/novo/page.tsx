import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AppHeader } from "@/components/AppHeader";
import { Card } from "@/components/ui/Card";
import { NewChecklistForm } from "./NewChecklistForm";

export default async function NewChecklistPage() {
  const session = await auth();
  const user = session!.user;

  const areas = await prisma.area.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    include: { posts: { where: { active: true }, orderBy: { name: "asc" } } },
  });

  const now = new Date();

  return (
    <div className="flex-1 flex flex-col bg-background">
      <AppHeader userName={user.name} backHref="/" title="Iniciar Checklist" />
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-6 flex flex-col gap-5">
        <Card className="p-4">
          <p className="text-sm text-brand-700">
            <strong>Guarda-vidas:</strong> {user.name}
          </p>
          <p className="text-sm text-brand-700">
            <strong>Data:</strong>{" "}
            {now.toLocaleDateString("pt-BR")} &nbsp;
            <strong>Início:</strong>{" "}
            {now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
          </p>
        </Card>

        {areas.length === 0 ? (
          <Card className="p-4 text-sm text-brand-700">
            Nenhuma área/posto cadastrado ainda. Peça para a liderança
            cadastrar em <strong>Painel da Liderança → Administração</strong>.
          </Card>
        ) : (
          <NewChecklistForm areas={areas} />
        )}
      </main>
    </div>
  );
}
