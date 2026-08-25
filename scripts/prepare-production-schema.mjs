// Gera prisma/schema.production.prisma a partir de prisma/schema.prisma,
// trocando apenas o datasource de SQLite (usado em desenvolvimento local)
// para PostgreSQL (usado em produção/Vercel).
//
// Isso existe para nunca precisarmos manter dois arquivos de schema
// manualmente em sincronia: o schema de produção é sempre derivado
// automaticamente do schema principal no momento do build. O arquivo
// gerado NÃO deve ser editado à mão nem commitado (está no .gitignore).

import { readFileSync, writeFileSync } from "fs";
import path from "path";

const root = path.resolve(import.meta.dirname, "..");
const sourcePath = path.join(root, "prisma", "schema.prisma");
const targetPath = path.join(root, "prisma", "schema.production.prisma");

const source = readFileSync(sourcePath, "utf8");

const sqliteBlock = `datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}`;

const postgresBlock = `datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}`;

if (!source.includes(sqliteBlock)) {
  console.error(
    "prepare-production-schema: não encontrei o datasource SQLite esperado em prisma/schema.prisma. " +
      "O schema principal deve ter sido alterado — atualize este script antes de publicar."
  );
  process.exit(1);
}

const production = source.replace(sqliteBlock, postgresBlock);
writeFileSync(targetPath, production, "utf8");

console.log("prisma/schema.production.prisma gerado a partir de prisma/schema.prisma.");
