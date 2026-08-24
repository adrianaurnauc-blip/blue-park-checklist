# Checklist Digital de Inspeção dos Guarda-Vidas — Blue Park Foz

Sistema web responsivo (funciona muito bem em celular) para os guarda-vidas
realizarem a inspeção do posto, marcarem itens como CONFORME/NÃO CONFORME e
registrarem não conformidades com fotos. A liderança analisa, classifica a
prioridade, acompanha o chamado no Infraspeak (registro manual, sem
integração automática ainda) e encerra a ocorrência.

O sistema tem **dois tipos de checklist**:

1. **Checklist Guarda-Vidas** — inspeção de posto (área/posto/turno), aberto
   a todos os guarda-vidas.
2. **Checklist de Abertura — Líder de Operações** — a Lista de Inspeção
   Diária de Abertura do parque inteiro (36 categorias, 171 itens,
   transcrita da planilha fornecida pela Blue Park), com opção de marcar
   item como **Não Aplicável (N/A)** além de Conforme/Não Conforme. Só
   usuários com perfil Liderança podem iniciar este checklist.

Ambos usam o mesmo fluxo de não conformidade, numeração de ocorrência,
painel da liderança e histórico de auditoria.

Este arquivo explica, passo a passo e sem pressupor conhecimento técnico,
como colocar o sistema para rodar no seu computador.

---

## 1. O que você precisa instalar antes (uma única vez)

Você precisa do **Node.js** (o programa que executa o sistema).

1. Acesse https://nodejs.org/
2. Baixe a versão **LTS** (a recomendada, com o botão maior/verde).
3. Abra o instalador baixado e clique em "Avançar/Next" em todas as telas,
   aceitando as opções padrão, até finalizar.
4. Para confirmar que funcionou: abra o **Terminal** (no Mac: aplicativo
   "Terminal"; no Windows: "Prompt de Comando" ou "PowerShell") e digite:
   ```
   node -v
   ```
   Se aparecer algo como `v20.x.x` ou `v22.x.x`, está tudo certo.

---

## 2. Baixando o sistema

Se você recebeu esta pasta pronta (por e-mail, pendrive, download de ZIP),
apenas descompacte-a em um local de fácil acesso, como a Área de
Trabalho/Desktop, e pule para o passo 3.

Se estiver usando o Git (controle de versão), clone o repositório
normalmente.

---

## 3. Preparando o sistema (uma única vez, ou quando for reinstalar)

1. Abra o Terminal.
2. Digite `cd ` (com um espaço depois) e arraste a pasta do projeto
   (`blue-park-checklist`) para dentro da janela do Terminal — o caminho da
   pasta será preenchido automaticamente. Aperte Enter.
3. Digite o comando abaixo e aperte Enter. Isso baixa e instala tudo que o
   sistema precisa para funcionar (pode demorar alguns minutos):
   ```
   npm install
   ```
   Se aparecerem várias linhas amarelas de "warning", pode ignorar — não é
   erro. Se aparecer a palavra **"error"** em vermelho, copie a mensagem e
   peça ajuda ao time técnico.
4. Digite o comando abaixo e aperte Enter. Isso cria o banco de dados do
   sistema (um arquivo local) e já cadastra os itens padrão do checklist e
   dois usuários de teste:
   ```
   npm run setup
   ```
   Ao final, deve aparecer "Seed concluído com sucesso."

---

## 4. Ligando o sistema

1. No mesmo Terminal (na pasta do projeto), digite:
   ```
   npm run dev
   ```
2. Espere aparecer uma linha parecida com `- Local: http://localhost:3000`.
3. Abra o navegador (Chrome, por exemplo) e acesse:
   ```
   http://localhost:3000
   ```
4. Pronto — a tela de login vai aparecer.

Para **desligar** o sistema, volte ao Terminal e aperte `Ctrl + C`.

> **Importante:** esta forma de rodar (`npm run dev`) é para uso local/teste
> no seu computador. Para o sistema ficar disponível para todos os
> guarda-vidas pela internet, ele precisa ser publicado em um servidor —
> fale com o time técnico sobre isso quando estiver pronto para essa etapa
> (é um passo de hospedagem, não muda o código do sistema).

---

## 5. Usuários de teste já cadastrados

O comando `npm run setup` já cria dois usuários para você testar o sistema
imediatamente:

| Perfil | E-mail | Senha |
|---|---|---|
| Liderança | `lideranca@bluepark.com.br` | `Lideranca@123` |
| Guarda-Vidas | `guardavidas@bluepark.com.br` | `GuardaVidas@123` |

**Troque essas senhas (ou crie novos usuários e desative estes) antes de usar
com dados reais.** Novos usuários podem ser cadastrados dentro do próprio
sistema, em **Painel da Liderança → Administração → Usuários**, estando
logado como um usuário de perfil Liderança.

---

## 6. O que você precisa cadastrar antes do uso real

O sistema já vem com os itens de checklist descritos no escopo do projeto
(Equipamentos de Salvamento, Comunicação, Condições do Posto, Área Aquática,
Sinalização e Segurança), mas as **áreas e postos são genéricos**
("Área a configurar" / "Posto a configurar") — eles precisam ser
substituídos pelos nomes reais do Blue Park. Como Liderança, acesse
**Painel da Liderança → Administração** e cadastre/ative:

1. **Áreas** (ex: nomes reais das piscinas/setores do parque);
2. **Postos** dentro de cada área;
3. **Usuários** (um usuário para cada guarda-vidas e cada pessoa da
   liderança);
4. Revise as **Categorias** e **Itens do checklist** e ajuste, adicione ou
   desative o que fizer sentido para a operação real (desativar não apaga o
   histórico já registrado).

---

## 7. Como testar o fluxo completo

1. Entre como **Guarda-Vidas** → **Iniciar Checklist** → escolha
   área/posto/turno → responda os itens como **Conforme** ou
   **Não Conforme**.
2. Ao marcar **Não Conforme**, preencha a descrição, tire/anexe uma foto,
   informe risco imediato, necessidade de manutenção e isolamento, e envie —
   um número único (ex: `NC-2026-000001`) é gerado.
3. Finalize o checklist — a tela de conclusão mostra o resumo e alerta sobre
   não conformidades.
4. Saia e entre como **Liderança** → **Painel da Liderança** → abra a
   ocorrência criada → classifique a prioridade (Médio/Alta/Urgente/
   Intervenção Imediata), avance o status, registre o número do chamado do
   Infraspeak (manualmente, digitando) e encerre a ocorrência.
5. Confira o histórico de alterações na própria tela da ocorrência.

---

## 8. Estrutura do projeto (para quem for dar manutenção técnica)

- **Next.js 16 (App Router) + TypeScript** — framework web full-stack.
- **Prisma ORM + SQLite** (`prisma/schema.prisma`, `prisma/dev.db`) — banco
  de dados relacional. Para produção com múltiplos usuários simultâneos,
  recomenda-se migrar para PostgreSQL (troca simples no Prisma).
- **NextAuth (Auth.js) v5** com login por e-mail/senha e dois perfis
  (`GUARDA_VIDAS`, `LIDERANCA`) — `src/auth.ts`.
- **Tailwind CSS**, mobile-first.
- Fotos são salvas em `public/uploads` (sistema de arquivos local). Para
  produção com múltiplos servidores, trocar por um bucket (S3, R2 etc.) em
  `src/lib/storage.ts` — a assinatura da função não muda para o resto do
  sistema.
- Toda escrita passa por **Server Actions** que validam permissão no
  servidor (`src/lib/permissions.ts`), nunca confiando apenas na interface.
- Log de auditoria em `AuditLog` (tabela do banco) — nunca é apagado.

### Preparado para a futura integração com o Infraspeak

Nenhuma integração automática foi feita ainda (conforme solicitado). Toda a
camada está isolada em `src/lib/integrations/infraspeak.ts`:

- Nenhuma credencial está no código — tudo viria de variáveis de ambiente
  (`.env`, nunca commitado no Git).
- A função `createInfraspeakTicket()` já está com a assinatura pronta e
  documentada; hoje ela lança um erro proposital porque nenhuma tela a
  chama ainda — o fluxo atual é 100% manual (a liderança abre o chamado
  no ambiente do Infraspeak e digita o número na tela da ocorrência).
- O botão "Abrir Chamado no Infraspeak" já existe na tela da ocorrência e
  abre a URL configurada em `INFRASPEAK_BASE_URL` (variável de ambiente,
  hoje em branco) em uma nova aba.

Quando a integração for contratada/homologada, basta implementar a chamada
HTTP real dentro de `createInfraspeakTicket()` e ligá-la a um botão — não é
necessário reestruturar telas, banco de dados ou permissões.

---

## 9. Variáveis de ambiente (`.env`)

O arquivo `.env` já vem preenchido para uso local/teste. Nunca compartilhe
esse arquivo publicamente (ele está no `.gitignore`, ou seja, não é
enviado ao Git). Para um ambiente de produção, gere um novo valor seguro
para `AUTH_SECRET` (pode usar `npx auth secret` no Terminal, dentro da
pasta do projeto).

---

## 10. Comandos úteis (resumo)

| Comando | O que faz |
|---|---|
| `npm install` | Instala as dependências do sistema (uma vez) |
| `npm run setup` | Cria o banco de dados e os dados iniciais |
| `npm run dev` | Liga o sistema em modo de teste local |
| `npm run build` | Prepara o sistema para produção |
| `npm run start` | Roda a versão de produção (depois do `build`) |
