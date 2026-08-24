import { PrismaClient, type ChecklistType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// Checklist de inspeção de posto (guarda-vidas)
// ---------------------------------------------------------------------------

const GUARDA_VIDAS_CATEGORIES: { name: string; items: string[] }[] = [
  {
    name: "A. Equipamentos de Salvamento",
    items: [
      "Boias de salvamento",
      "Corda de salvamento",
      "Bastão",
      "Apito",
      "Cadeira de salvamento",
      "Guarda-sol",
      "Equipamentos de apoio",
      "Outros equipamentos existentes no posto",
    ],
  },
  {
    name: "B. Comunicação",
    items: [
      "Rádio comunicador",
      "Funcionamento do rádio",
      "Bateria",
      "Canal correto",
      "Comunicação com a equipe",
      "Carregador/base, quando aplicável",
    ],
  },
  {
    name: "C. Condições do Posto",
    items: [
      "Cadeira em condições adequadas",
      "Estrutura do posto",
      "Piso",
      "Cobertura",
      "Guarda-sol",
      "Sinalização",
      "Visibilidade da área",
      "Ausência de obstáculos",
    ],
  },
  {
    name: "D. Área Aquática",
    items: [
      "Condições aparentes da piscina",
      "Bordas",
      "Piso",
      "Escadas",
      "Corrimãos",
      "Guarda-corpos",
      "Sinalização",
      "Equipamentos de segurança",
      "Condições de acesso",
      "Existência de objetos que possam oferecer risco",
    ],
  },
  {
    name: "E. Sinalização e Segurança",
    items: [
      "Placas existentes",
      "Placas legíveis",
      "Sinalização de profundidade",
      "Sinalização de regras",
      "Sinalização de risco",
      "Isolamentos/barreiras",
      "Outros elementos de segurança",
    ],
  },
];

// ---------------------------------------------------------------------------
// Checklist de Abertura — Líder de Operações
//
// Transcrito integralmente do arquivo "Check_list_Lider_Abertura.xlsx"
// (Lista de Inspeção Diária de Abertura do Blue Park), fornecido pela Blue
// Park Foz. Nomes de categorias e itens preservam o texto original da
// planilha (incluindo pequenas inconsistências de digitação do documento
// fonte). Uma categoria da planilha original (linha 113) não tinha nome —
// pelo conteúdo dos itens (lacre, medidor de pressão, validade, sinalização),
// foi identificada como "Extintores" e nomeada assim aqui.
// ---------------------------------------------------------------------------

const LIDER_CATEGORIES: { name: string; items: string[] }[] = [
  {
    name: "Atendimento / Gerência",
    items: [
      "Vidros limpos",
      "Lixeiras limpas e vazias",
      "Limpeza chão",
      "Limpeza Geral",
    ],
  },
  {
    name: "Catraca Entrada",
    items: [
      "Catraca bilheteria operando",
      "Lixeiras limpas e vazias",
      "Limpeza chão",
      "Limpeza Geral",
    ],
  },
  {
    name: "Bilheteria",
    items: [
      "Vidros limpos",
      "Limpeza e organização do local",
      "Lixeiras limpas e vazias",
    ],
  },
  {
    name: "Vestiários / Banheiros Externos / Atendimento",
    items: [
      "Descargas funcionando",
      "Lixos limpos e vazios",
      "Vasos limpos",
      "Dispensers abastecidos",
      "Papel higiênico abastecido",
      "Duchas quentes",
      "Secadores de mão funcionando",
      "Limpeza chão",
      "Limpeza Geral",
      "Lâmpadas funcionando",
    ],
  },
  {
    name: "Praça Alimentação Praia",
    items: [
      "Limpeza chão PDVS",
      "Limpeza mesas e cadeiras A&B",
      "Lixeiras limpas e vazias",
    ],
  },
  {
    name: "Banheiros Praça Alimentação",
    items: [
      "Descargas funcionando",
      "Lixeiras limpas e vazias",
      "Vasos limpos",
      "Dispensers abastecidos",
      "Papel higiênico abastecido",
      "Secadores de mão funcionando",
      "Limpeza chão",
      "Limpeza Geral",
      "Lâmpadas funcionando",
    ],
  },
  {
    name: "Banheiros Tirolesa",
    items: [
      "Descargas funcionando",
      "Lixeiras limpas e vazias",
      "Vasos limpos",
      "Dispensers abastecidos",
      "Papel higiênico abastecido",
      "Secadores de mão funcionando",
      "Limpeza chão",
      "Limpeza Geral",
      "Lâmpadas funcionando",
    ],
  },
  {
    name: "Deck Tirolesa e Acqua Lounge",
    items: [
      "Limpeza chão",
      "Limpeza mesas e cadeiras A&B",
      "Lixeiras limpas e vazias",
    ],
  },
  {
    name: "Manutenção / Piscinas",
    items: [
      "Temperatura da água Blue Waves_______°                     Acqua Lounge _______° Tobogãs _______°",
      "Temperatura da água Área Kids _______°                     Área Baby _______° Lazy River _______°",
      "Bombas das Atrações acionadas",
      "Manutenção em Geral operando",
    ],
  },
  {
    name: "Atrações Blue",
    items: [
      "Check list Twist Tub Realizado",
      "Check list Fast Fall´s Realizado",
      "Check list Área Kids Realizado",
      "Check list Área Baby Realizado",
      "Check list Lazy River Realizado",
      "Removido acumulo de areia no Lazy River",
      "Check list Super Maverick Realizado",
    ],
  },
  {
    name: "Guarda-Vidas MTR",
    items: [
      "Check list Praia Thermal / Bar Aquático MTR",
      "Check list Baldão MTR",
      "Check list Piscinas Superiores MTR",
    ],
  },
  {
    name: "Guarda-Vidas Blue Park",
    items: [
      "Check list Blue Wave Realizado",
      "Check list Ácqua Lounge Realizado",
      "Organização Espreguiçadeiras",
      "Esvaziar lava pés no final da operação",
      "Praia em condições para abertura",
      "Operação das Ondas funcionando ínicio 09:30h",
    ],
  },
  {
    name: "Ambulatório",
    items: [
      "Técnico de Enfermagem presente",
      "Limpeza do local",
      "Ambulatório em condições para abertura",
      "Sem partes soltas ou pontas que possam machucar",
    ],
  },
  {
    name: "Plataforma",
    items: [
      "Plataforma de cimento - sem buracos ou desníveis que possam provocar queda",
      "Faixas de sinalização de solo da plataforma visíveis",
      "Sem partes soltas ou pontas que possam machucar",
      "Grades Fixas e firme",
    ],
  },
  {
    name: "Régua e Placa de sinalização (Superior)",
    items: [
      "Números e marcações visiveis",
      "Fixa e firme",
      "Sem partes soltas ou pontas que possam machucar",
    ],
  },
  {
    name: "Som (Recreação)",
    items: [
      "Som da praia ligado as 09:00 hs",
      "Som da entrada ligado as 10:00 hs",
      "Som da ilha ligado as 10:00 hs",
    ],
  },
  {
    name: "Controle de Acesso",
    items: [
      "Controlador posicionado na Fronteira Blue / MTR e catraca MY Mabu",
      "Controlador Retaguarda",
      "Piso sem partes soltas ou pontas que possam machucar",
      "Lacrado",
      "Medidor de pressão no verde (caso seja CO² desconsiderar)",
      "Data de validade dentro do prazo",
      "Sinalizado com placa indicativa com texto visível e/ou marcação de solo visível",
    ],
  },
  {
    name: "Contador Manual",
    items: [
      "Contador manual - com todos os botões funcionando (Zerar e avançar giro)",
      "Contador manual - Contador de giro funcionado corretamente sem pular ou não contar os giros na sequência",
    ],
  },
  {
    name: "Régua (interna)",
    items: [
      "Números e marcações visiveis",
      "Fixa e firme",
      "Sem partes soltas ou pontas que possam machucar",
    ],
  },
  {
    name: "Escadas de Acesso à Plataforma",
    items: [
      "Escadas - Placas de metal fixas e firmes, sem pontas ou partes soltas que possam machucar",
      "Escadas - Grades de proteção lateral firmes e fixas, sem pontas ou partes soltas que possam machucar",
      "Escadas de embarque e desembarque limpas",
    ],
  },
  {
    name: "Plataforma",
    items: [
      "Plataforma de cimento - sem buracos ou desníveis que possam provocar queda",
      "Plataforma giratória de madeira - sem buracos ou desníveis que possam provocar queda",
      "Plataforma giratória de madeira - madeiras firmes e fixas",
      "Faixas de sinalização de solo da plataforma visíveis",
    ],
  },
  {
    name: "Extintores da Plataforma",
    items: [
      "Lacrados",
      "Medidor de pressão no verde (caso seja CO² desconsiderar)",
      "Data de validade dentro do prazo",
      "Sinalizado com placa indicativa com texto visível e/ou marcação de solo visível",
    ],
  },
  {
    name: "Materiais de Limpeza",
    items: [
      "Vassoura e rodo em condições de uso (cerdas firmes, borracha do rodo inteiras e cabos inteiros e firmes)",
      "Panos em condições de uso",
      "Produtos de limpeza com a descrição do produto legível e em condições de uso",
    ],
  },
  {
    name: "Maca e Caixa de 1º Socorros",
    items: [
      "Capa da Maca em condições de uso",
      "Maca sem rachaduras ou trincas e pontas que possam machucar",
      "Cintos de amarração em condições de uso",
      "Caixa de primeiros socorros no local e fechada com o lacre de segurança",
      "Caixa sem nenhuma rachadura ou trinca que possa expor os itens internos",
      "Maca e Caixa de Primeiro Socorros limpas",
    ],
  },
  {
    name: "Botes",
    items: [
      "Sem partes soltas ou pontas que possam machucar",
      "Adesivos de segurança legíveis",
      "Proteção do volante em bom estado de conservação",
      "Fitas anti-derrapantes fixas nos assentos",
      "Ralos internos limpos",
      "Boias sem vazamento ou baixa pressão aparente das boias",
      "Botes limpos",
    ],
  },
  {
    name: "Cadeira de Rodas e Materiais para Resgate",
    items: [
      "Cadeira de Rodas em condições de uso (Evolution ou Spleshi)",
      "Varão em condições de uso",
      "04 - Coletes de Segurança em condições de uso",
      "Boias em condições de uso",
    ],
  },
  {
    name: "Régua (externa)",
    items: [
      "Números e marcações visiveis",
      "Fixa e firme",
      "Sem partes soltas ou pontas que possam machucar",
    ],
  },
  {
    name: "Divisórias de Fila e Coberturas",
    items: [
      "Firmes e fixas",
      "Sem pontas ou partes que possam machucar",
      "Divisórias de Fila móveis de encurtamento de fila firmes e com o movimento livre para mudança da direção da fila",
      "Divisórias de emergência (vermelha) das filas faceis de retirar quando puxadas para cima",
      "Corrente para fechamento/abertura do encurtamento de fila funcionando",
      "Cobertura - Estruturas firmes e fixas",
      "Cobertura - Sem partes soltas ou pontas que possam machucar",
      "Cobertura - Tecido inteiro e sem rasgos, firmes e fixos nas estruturas",
      "Fila - Sem buracos ou desníveis que possam provocar queda",
      "Área da fila da Atração limpa",
    ],
  },
  {
    name: "Catraca",
    items: [
      "Catraca - Fixa e firme no chão",
      "Catraca - Com todos os braços firmes e fixos",
      "Catraca - Sem rachaduras ou pontas que possam machucar",
      "Catraca - Movimento de giro normal, com uma leve pressão a catraca gira, não pode estar rodando livremente nem muito travada para girar.",
      "Catraca - Contador de giro funcionado corretamente sem pular ou não contar os giros na sequência",
    ],
  },
  {
    name: "Slide",
    items: ["Sem Rachaduras", "Sem Vazamentos", "Sem ruidos anormais"],
  },
  {
    name: "Blue Store / Sandalharia",
    items: ["Limpeza Externa do local", "Vidros limpos"],
  },
  {
    name: "ATM Ilha",
    items: ["Limpeza do local", "Vidros limpos"],
  },
  {
    name: "Colaboradores Operações",
    items: [
      "Equipe completa Controlador de Acesso",
      "Equipe completa Guarda Vidas",
      "Equipe completa Limpeza",
      "Equipe completa Manutenção / Piscinas",
      "Equipe completa Operador de Atrações",
    ],
  },
  {
    name: "Passarela",
    items: [
      "Limpeza do local",
      "Aspersores ligados",
      "Lixeiras limpas e vazias",
      "Limpeza das 3 pontes",
    ],
  },
  {
    name: "Praça Alimentação Ilha",
    items: [
      "Limpeza do local",
      "Limpeza das mesas",
      "Lixeiras limpas e vazias",
      "Aspersores ligados",
    ],
  },
  {
    name: "Banheiros / Fraldário",
    items: [
      "Descargas funcionando",
      "Lixeiras limpas e vazias",
      "Vasos limpos",
      "Dispensers abastecidos",
      "Papel higiênico abastecido",
      "Duchas banheira infantil funcionando",
      "Secadores de mão funcionando",
      "Limpeza chão",
      "Limpeza Geral",
      "Microondas limpo e funcionando",
      "Lâmpadas funcionando",
    ],
  },
];

async function seedCategories(
  type: ChecklistType,
  categories: { name: string; items: string[] }[]
) {
  for (let i = 0; i < categories.length; i++) {
    const cat = categories[i];

    // Identidade estável = (type, order) — algumas categorias do documento
    // original se repetem de nome (ex: "Plataforma" aparece em duas atrações
    // distintas), então o nome sozinho não pode ser a chave.
    const existingCategory = await prisma.checklistCategory.findFirst({
      where: { type, order: i },
    });
    const category = existingCategory
      ? await prisma.checklistCategory.update({
          where: { id: existingCategory.id },
          data: { name: cat.name },
        })
      : await prisma.checklistCategory.create({
          data: { type, name: cat.name, order: i },
        });

    for (let j = 0; j < cat.items.length; j++) {
      const existingItem = await prisma.checklistItem.findFirst({
        where: { categoryId: category.id, order: j },
      });
      if (existingItem) {
        await prisma.checklistItem.update({
          where: { id: existingItem.id },
          data: { label: cat.items[j] },
        });
      } else {
        await prisma.checklistItem.create({
          data: { categoryId: category.id, label: cat.items[j], order: j },
        });
      }
    }
  }
}

async function main() {
  console.log("Cadastrando checklist de guarda-vidas (inspeção de posto)...");
  await seedCategories("GUARDA_VIDAS", GUARDA_VIDAS_CATEGORIES);

  console.log("Cadastrando checklist de Abertura — Líder de Operações...");
  await seedCategories("LIDER_ABERTURA", LIDER_CATEGORIES);

  console.log("Cadastrando área e posto de exemplo (a configurar pela liderança)...");
  const area = await prisma.area.upsert({
    where: { name: "Área a configurar" },
    create: { name: "Área a configurar" },
    update: {},
  });
  await prisma.post.upsert({
    where: { areaId_name: { areaId: area.id, name: "Posto a configurar" } },
    create: { areaId: area.id, name: "Posto a configurar" },
    update: {},
  });

  console.log("Cadastrando usuários de teste...");
  const leaderPasswordHash = await bcrypt.hash("Lideranca@123", 10);
  const lifeguardPasswordHash = await bcrypt.hash("GuardaVidas@123", 10);

  await prisma.user.upsert({
    where: { email: "lideranca@bluepark.com.br" },
    create: {
      name: "Liderança (Teste)",
      email: "lideranca@bluepark.com.br",
      passwordHash: leaderPasswordHash,
      role: "LIDERANCA",
    },
    update: {},
  });

  await prisma.user.upsert({
    where: { email: "guardavidas@bluepark.com.br" },
    create: {
      name: "Guarda-Vidas (Teste)",
      email: "guardavidas@bluepark.com.br",
      passwordHash: lifeguardPasswordHash,
      role: "GUARDA_VIDAS",
    },
    update: {},
  });

  console.log("Seed concluído com sucesso.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
