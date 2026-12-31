import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { readSigningSecret } from "@/lib/filament-guide/config";
import { createDownloadGetHandler } from "@/lib/filament-guide/download-handler";
import { GUIDE_PDF_PATH } from "@/lib/filament-guide/paths";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const get = createDownloadGetHandler({
  signingSecret: () => readSigningSecret(),
  loadPdf: () => readFile(resolve(process.cwd(), GUIDE_PDF_PATH)),
  now: () => new Date(),
});

export async function GET(request: Request) {
  return get(request);
}
