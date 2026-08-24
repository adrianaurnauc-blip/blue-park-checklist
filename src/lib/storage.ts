import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic"];

/**
 * Armazenamento de fotos das não conformidades.
 *
 * Implementação atual: sistema de arquivos local (public/uploads), suficiente
 * para o MVP rodando em um único servidor. Para produção com múltiplas
 * instâncias, troque o corpo desta função por um upload para um bucket
 * (S3, Cloudflare R2, etc.) mantendo a mesma assinatura — nenhuma tela
 * precisa mudar.
 */
export async function savePhoto(file: File): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Formato de imagem não suportado. Envie JPG, PNG, WEBP ou HEIC.");
  }
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error("A imagem é muito grande (máximo 8MB).");
  }

  await mkdir(UPLOAD_DIR, { recursive: true });

  const extension = file.type.split("/")[1] || "jpg";
  const filename = `${randomUUID()}.${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOAD_DIR, filename), buffer);

  return `/uploads/${filename}`;
}
