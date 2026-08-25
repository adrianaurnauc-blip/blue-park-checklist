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
> no seu computador — só funciona enquanto ele estiver ligado. Para o
> sistema ficar disponível na internet, para todos os guarda-vidas
> acessarem pelo celular a qualquer hora, veja a próxima seção.

---

## 5. Publicando na internet (para uso real, pelo celular)

Isso coloca o sistema em um endereço público (ex:
`https://blue-park-checklist.vercel.app`), acessível de qualquer celular
com internet, sem precisar do seu computador ligado. Vamos usar a
**Vercel** (gratuita para este uso), que hospeda o site e já oferece banco
de dados e armazenamento de fotos integrados — tudo pelo mesmo painel.

O código já está preparado para isso (usa PostgreSQL e Vercel Blob em
produção automaticamente; localmente continua tudo igual, sem mudar nada
do que você já configurou).

### 5.1. Criar conta na Vercel
1. Acesse **https://vercel.com/signup**
2. Escolha **"Continue with GitHub"** e entre com a mesma conta do GitHub
   onde está o código do sistema.

### 5.2. Importar o projeto
1. No painel da Vercel, clique em **"Add New..."** → **"Project"**.
2. Encontre o repositório `blue-park-checklist` na lista e clique em
   **"Import"**.
3. Na tela de configuração, **não clique em Deploy ainda** — antes,
   precisamos criar o banco de dados e o armazenamento de fotos (próximos
   passos). Pode deixar essa aba aberta e seguir.

### 5.3. Criar o banco de dados (Postgres)
1. Ainda na tela do projeto na Vercel, vá na aba **"Storage"**.
2. Clique em **"Create Database"** → escolha **"Postgres"** (pode aparecer
   como "Neon Postgres") → confirme a criação e **conecte ao projeto**
   quando for perguntado.
3. Isso preenche sozinho a variável `DATABASE_URL` do projeto — não
   precisa copiar/colar nada.

### 5.4. Criar o armazenamento de fotos (Blob)
1. Na mesma aba **"Storage"**, clique em **"Create Database"** de novo →
   escolha **"Blob"** → confirme e **conecte ao projeto**.
2. Isso preenche sozinho a variável `BLOB_READ_WRITE_TOKEN`.

### 5.5. Configurar a senha de autenticação
1. Vá na aba **"Settings"** → **"Environment Variables"** do projeto.
2. Adicione uma variável:
   - Nome: `AUTH_SECRET`
   - Valor: qualquer texto longo e aleatório (ex: cole 40 caracteres
     aleatórios de letras/números). Se tiver o sistema rodando localmente,
     pode gerar um digitando `npx auth secret` no Terminal, dentro da
     pasta do projeto, e copiar o valor gerado.
3. Salve.

### 5.6. Publicar
1. Volte para a tela de deploy do projeto (ou vá em **"Deployments"** →
   **"Redeploy"** se já tiver saído dela) e clique em **"Deploy"**.
2. Aguarde alguns minutos — a Vercel instala tudo, cria as tabelas no
   banco e já cadastra os itens do checklist automaticamente.
3. Ao terminar, a Vercel mostra o endereço público do sistema (algo como
   `https://blue-park-checklist-xxxx.vercel.app`). Esse é o link para os
   guarda-vidas e a liderança usarem, inclusive salvando como atalho na
   tela inicial do celular.

### 5.7. Depois do primeiro deploy
Os usuários de teste (seção 6 abaixo) já estarão cadastrados. **Antes de
usar com dados reais**, entre como Liderança, vá em
**Administração → Usuários**, cadastre os usuários reais (guarda-vidas e
liderança) e **desative** os dois usuários de teste.

Sempre que você (ou quem for mexer no código depois) enviar uma mudança
para o GitHub, a Vercel publica a atualização sozinha automaticamente —
não precisa repetir os passos acima, só o 5.6 é automático a partir daí.

---

## 6. Usuários de teste já cadastrados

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

## 7. O que você precisa cadastrar antes do uso real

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

## 8. Como testar o fluxo completo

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

## 9. Estrutura do projeto (para quem for dar manutenção técnica)

- **Next.js 16 (App Router) + TypeScript** — framework web full-stack.
- **Prisma ORM**, com dois datasources: **SQLite** localmente
  (`prisma/schema.prisma`, `prisma/dev.db`) e **PostgreSQL** em produção.
  `prisma/schema.production.prisma` é **gerado automaticamente** a partir
  de `prisma/schema.prisma` pelo script `scripts/prepare-production-schema.mjs`
  (rodado pelo comando `npm run vercel-build`) — nunca edite esse arquivo
  gerado à mão, ele não é commitado.
- **NextAuth (Auth.js) v5** com login por e-mail/senha e dois perfis
  (`GUARDA_VIDAS`, `LIDERANCA`) — `src/auth.ts`.
- **Tailwind CSS**, mobile-first.
- Fotos: em produção usam o **Vercel Blob** (ativado quando existe a
  variável `BLOB_READ_WRITE_TOKEN`); localmente, sem essa variável, caem
  automaticamente para `public/uploads` (sistema de arquivos) —
  `src/lib/storage.ts`.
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

## 10. Variáveis de ambiente (`.env`)

O arquivo `.env` já vem preenchido para uso local/teste. Nunca compartilhe
esse arquivo publicamente (ele está no `.gitignore`, ou seja, não é
enviado ao Git). Em produção (Vercel), `DATABASE_URL` e
`BLOB_READ_WRITE_TOKEN` são preenchidos automaticamente ao criar os
armazenamentos Postgres e Blob (seção 5); só `AUTH_SECRET` precisa ser
definido manualmente lá, com um valor gerado (`npx auth secret`), diferente
do usado localmente.

---

## 11. Comandos úteis (resumo)

| Comando | O que faz |
|---|---|
| `npm install` | Instala as dependências do sistema (uma vez) |
| `npm run setup` | Cria o banco de dados e os dados iniciais |
| `npm run dev` | Liga o sistema em modo de teste local |
| `npm run build` | Prepara o sistema para produção |
| `npm run start` | Roda a versão de produção (depois do `build`) |
