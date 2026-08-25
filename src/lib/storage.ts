import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic"];

/**
 * Armazenamento de fotos das não conformidades.
 *
 * Em produção (Vercel), o sistema de arquivos é somente leitura/efêmero, então
 * as fotos são enviadas para o Vercel Blob (ativado automaticamente quando a
 * variável de ambiente BLOB_READ_WRITE_TOKEN existe — criada ao adicionar um
 * "Blob Store" no projeto na Vercel).
 *
 * Em desenvolvimento local, sem essa variável configurada, as fotos são
 * salvas em public/uploads no próprio computador — não precisa configurar
 * nada para testar localmente.
 */
export async function savePhoto(file: File): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Formato de imagem não suportado. Envie JPG, PNG, WEBP ou HEIC.");
  }
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error("A imagem é muito grande (máximo 8MB).");
  }

  const extension = file.type.split("/")[1] || "jpg";
  const filename = `${randomUUID()}.${extension}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`uploads/${filename}`, file, {
      access: "public",
      contentType: file.type,
    });
    return blob.url;
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadDir, filename), buffer);

  return `/uploads/${filename}`;
}
