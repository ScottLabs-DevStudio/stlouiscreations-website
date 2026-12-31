import { verifySignedDownload } from "@/lib/filament-guide/signed-link";

export const GUIDE_DOWNLOAD_FILENAME = "St-Louis-Creations-Filament-Guide.pdf";

export type DownloadHandlerDependencies = {
  signingSecret(): string | undefined;
  loadPdf(): Promise<Uint8Array>;
  now(): Date;
};

const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

const text = (body: string, status: number) =>
  new Response(body, {
    status,
    headers: { ...privateHeaders, "Content-Type": "text/plain; charset=utf-8" },
  });

/**
 * Builds the GET handler for `/api/filament-guide/download`. Serves the PDF
 * only for an unexpired HMAC-signed link; 410 when expired, 403 when forged
 * or malformed, 503 when the signing secret is not configured.
 */
export function createDownloadGetHandler(deps: DownloadHandlerDependencies) {
  return async function get(request: Request) {
    const secret = deps.signingSecret();
    if (!secret) return text("The guide is temporarily unavailable.", 503);

    const check = verifySignedDownload(
      secret,
      new URL(request.url).searchParams,
      deps.now().getTime(),
    );
    if (check === "expired") {
      return text("This download link has expired. Request the guide again at /filament-guide.", 410);
    }
    if (check === "invalid") return text("This download link is not valid.", 403);

    const pdf = await deps.loadPdf();
    return new Response(new Uint8Array(pdf), {
      status: 200,
      headers: {
        ...privateHeaders,
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${GUIDE_DOWNLOAD_FILENAME}"`,
        "Content-Length": String(pdf.byteLength),
      },
    });
  };
}
