import "server-only";
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { randomBytes } from "node:crypto";

const UPLOAD_DIR = join(process.cwd(), "public", "uploads");
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export type SaveResult = { url: string } | { error: string };

/**
 * Save an uploaded image File to /public/uploads and return its public URL.
 * Swap this implementation for S3 / R2 in production without touching callers.
 */
export async function saveUpload(file: File, prefix = "file"): Promise<SaveResult> {
  if (!file || file.size === 0) return { error: "Empty file" };
  if (file.size > MAX_BYTES) return { error: "File too large (max 8MB)" };
  if (!ALLOWED.has(file.type)) return { error: "Unsupported file type" };

  const ext = EXT[file.type] ?? "bin";
  const name = `${prefix}-${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;

  await mkdir(UPLOAD_DIR, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(join(UPLOAD_DIR, name), buffer);

  return { url: `/uploads/${name}` };
}
