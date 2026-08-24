import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const CATEGORIES: { name: string; items: string[] }[] = [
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

async function main() {
  console.log("Cadastrando categorias e itens do checklist...");
  for (let i = 0; i < CATEGORIES.length; i++) {
    const cat = CATEGORIES[i];
    const category = await prisma.checklistCategory.upsert({
      where: { name: cat.name },
      create: { name: cat.name, order: i },
      update: { order: i },
    });
    for (let j = 0; j < cat.items.length; j++) {
      const existing = await prisma.checklistItem.findFirst({
        where: { categoryId: category.id, label: cat.items[j] },
      });
      if (existing) {
        await prisma.checklistItem.update({
          where: { id: existing.id },
          data: { order: j },
        });
      } else {
        await prisma.checklistItem.create({
          data: { categoryId: category.id, label: cat.items[j], order: j },
        });
      }
    }
  }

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
