import { auth } from "@/auth";
import { AppHeader } from "@/components/AppHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { startLeaderChecklist } from "@/app/checklist/actions";

export default async function NewLeaderChecklistPage() {
  const session = await auth();
  const user = session!.user;
  const now = new Date();

  return (
    <div className="flex-1 flex flex-col bg-background">
      <AppHeader
        userName={user.name}
        backHref="/"
        title="Checklist de Abertura — Líder"
      />
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-6 flex flex-col gap-5">
        <Card className="p-4">
          <p className="text-sm text-brand-700">
            <strong>Líder de Operações:</strong> {user.name}
          </p>
          <p className="text-sm text-brand-700">
            <strong>Data:</strong> {now.toLocaleDateString("pt-BR")} &nbsp;
            <strong>Início:</strong>{" "}
            {now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
          </p>
        </Card>

        <Card className="p-4 text-sm text-brand-700">
          Lista de Inspeção Diária de Abertura do Blue Park — cobre todas as
          áreas do parque (atendimento, catracas, banheiros, atrações,
          guarda-vidas, ambulatório, controle de acesso, etc). Ao final,
          itens marcados como <strong>Não Conforme</strong> geram uma
          ocorrência para a liderança acompanhar, do mesmo jeito que no
          checklist de guarda-vidas.
        </Card>

        <form action={startLeaderChecklist}>
          <Button type="submit">Iniciar Inspeção de Abertura</Button>
        </form>
      </main>
    </div>
  );
}
