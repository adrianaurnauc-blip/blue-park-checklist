import { auth } from "@/auth";
import { AppHeader } from "@/components/AppHeader";
import { LinkButton } from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";

export default async function HomePage() {
  const session = await auth();
  const user = session!.user;

  const inProgress = await prisma.checklist.findFirst({
    where: { userId: user.id, status: "EM_ANDAMENTO" },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex-1 flex flex-col bg-background">
      <AppHeader userName={user.name} />
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-8 flex flex-col gap-8">
        <div className="text-center">
          <h1 className="text-xl font-bold text-brand-900 leading-snug">
            CHECKLIST OPERACIONAL
            <br />
            GUARDA-VIDAS — BLUE PARK
          </h1>
          <p className="text-brand-600 text-sm mt-2">
            Olá, {user.name.split(" ")[0]}. Selecione uma opção abaixo.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {inProgress && (
            <LinkButton href={`/checklist/${inProgress.id}`} variant="danger">
              ⏱ Continuar checklist em andamento
            </LinkButton>
          )}
          <LinkButton href="/checklist/novo">▶ Iniciar Checklist</LinkButton>
          {user.role === "LIDERANCA" && (
            <LinkButton href="/checklist/lider/novo" variant="secondary">
              🌅 Checklist de Abertura (Líder)
            </LinkButton>
          )}
          <LinkButton href="/minhas-ocorrencias" variant="secondary">
            📋 Minhas Ocorrências
          </LinkButton>
          {user.role === "LIDERANCA" && (
            <LinkButton href="/painel" variant="secondary">
              📊 Painel da Liderança
            </LinkButton>
          )}
        </div>
      </main>
    </div>
  );
}
