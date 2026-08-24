/**
 * Camada de integração com o Infraspeak.
 *
 * NESTE MOMENTO NÃO HÁ INTEGRAÇÃO ATIVA. Este módulo existe apenas para que,
 * no futuro, a chamada à API do Infraspeak possa ser implementada aqui sem
 * precisar alterar telas, formulários ou o restante da aplicação.
 *
 * Regras importantes:
 * - Nenhuma credencial, token ou chave de API deve ser escrita diretamente
 *   no código. Tudo deve vir de variáveis de ambiente (process.env).
 * - Nenhum endpoint real foi inventado — INFRASPEAK_BASE_URL fica em branco
 *   até que a Blue Park forneça as informações reais de integração.
 */

export interface InfraspeakTicketRequest {
  nonConformityCode: string;
  title: string;
  description: string;
  priority: string;
  area: string;
  post: string;
}

export interface InfraspeakTicketResult {
  ticketNumber: string;
  ticketUrl?: string;
}

/**
 * Indica se a integração automática está configurada (variáveis de ambiente
 * presentes). Enquanto retornar `false`, a aplicação usa o fluxo manual:
 * a liderança abre o chamado no ambiente do Infraspeak e digita o número
 * do chamado no sistema.
 */
export function isInfraspeakIntegrationEnabled(): boolean {
  return Boolean(process.env.INFRASPEAK_BASE_URL);
}

/**
 * Ponto único de entrada para abertura automática de chamado no futuro.
 * Hoje lança um erro proposital: nenhuma tela chama esta função ainda —
 * o fluxo atual é 100% manual (registro do número do chamado).
 */
export async function createInfraspeakTicket(
  _request: InfraspeakTicketRequest
): Promise<InfraspeakTicketResult> {
  if (!isInfraspeakIntegrationEnabled()) {
    throw new Error(
      "Integração com o Infraspeak ainda não configurada. Defina INFRASPEAK_BASE_URL e implemente createInfraspeakTicket()."
    );
  }

  // Espaço reservado para a chamada real à API do Infraspeak quando a
  // integração for contratada/homologada. Exemplo de formato esperado
  // (a confirmar com a documentação oficial do Infraspeak):
  //
  // const response = await fetch(`${process.env.INFRASPEAK_BASE_URL}/tickets`, {
  //   method: "POST",
  //   headers: {
  //     "Content-Type": "application/json",
  //     Authorization: `Bearer ${process.env.INFRASPEAK_API_TOKEN}`,
  //   },
  //   body: JSON.stringify(_request),
  // });
  // if (!response.ok) throw new Error("Falha ao abrir chamado no Infraspeak");
  // return await response.json();

  throw new Error("createInfraspeakTicket() ainda não implementado.");
}

/**
 * URL do ambiente do Infraspeak para abertura manual do chamado (aba nova).
 * Configurável por variável de ambiente; se não configurada, o botão informa
 * a liderança que o endereço precisa ser cadastrado.
 */
export function getInfraspeakManualUrl(): string | null {
  return process.env.INFRASPEAK_BASE_URL || null;
}
