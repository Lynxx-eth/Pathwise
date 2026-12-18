// Basic local file storage for uploaded materials (Step 1 item 5).
// Swappable for S3/GCS later — the rest of the app only calls saveUpload().
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";

// Write uploads under the OS temp dir (always writable, including on hosts like
// Render with an ephemeral filesystem). We extract text immediately and store
// it in the DB, so the raw file not surviving a redeploy is fine for MVP.
// Override with UPLOAD_DIR if you later attach persistent/object storage.
const UPLOAD_ROOT = process.env.UPLOAD_DIR || join(tmpdir(), "pathwise-uploads");

export interface SavedFile {
  storagePath: string;
  sizeBytes: number;
}

export async function saveUpload(
  userId: string,
  originalName: string,
  data: Buffer
): Promise<SavedFile> {
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const dir = join(UPLOAD_ROOT, userId);
  await mkdir(dir, { recursive: true });
  const storagePath = join(dir, `${randomUUID()}-${safeName}`);
  await writeFile(storagePath, data);
  return { storagePath, sizeBytes: data.length };
}

// File types we accept (blueprint: PDF/DOCX/PPTX only).
export const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
  "application/vnd.openxmlformats-officedocument.presentationml.presentation", // .pptx
]);
