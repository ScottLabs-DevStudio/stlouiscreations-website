/** Lowercased media type of the request body, without parameters. */
export function requestMediaType(request: Request) {
  return request.headers
    .get("content-type")
    ?.split(";", 1)[0]
    ?.trim()
    .toLowerCase();
}

function singleForwardedValue(request: Request, headerName: string) {
  if (!request.headers.has(headerName)) return { state: "absent" } as const;

  const value = request.headers.get(headerName)?.trim();
  if (!value || value.includes(",")) return { state: "invalid" } as const;

  return { state: "valid", value } as const;
}

/**
 * Origin the request was addressed to, from `x-forwarded-proto` and
 * `x-forwarded-host` when present, else from the URL and `host`. Returns
 * undefined for ambiguous (comma-joined) or non-http(s) values.
 */
export function requestTargetOrigin(request: Request) {
  const forwardedProtocol = singleForwardedValue(request, "x-forwarded-proto");
  if (forwardedProtocol.state === "invalid") return undefined;

  const protocol =
    forwardedProtocol.state === "valid"
      ? forwardedProtocol.value
      : new URL(request.url).protocol.slice(0, -1);
  if (protocol !== "http" && protocol !== "https") return undefined;

  const forwardedHost = singleForwardedValue(request, "x-forwarded-host");
  if (forwardedHost.state === "invalid") return undefined;

  const host =
    forwardedHost.state === "valid"
      ? forwardedHost.value
      : request.headers.get("host")?.trim() || new URL(request.url).host;
  if (!host || host.includes(",")) return undefined;

  const candidateOrigin = `${protocol}://${host}`;
  try {
    const parsedTarget = new URL(candidateOrigin);
    return parsedTarget.origin === candidateOrigin ? parsedTarget.origin : undefined;
  } catch {
    return undefined;
  }
}

/** The `Origin` header when it is a bare http(s) origin, else undefined. */
export function requestOriginHeader(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return undefined;

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    return undefined;
  }

  if (
    (parsedOrigin.protocol !== "http:" && parsedOrigin.protocol !== "https:") ||
    origin !== parsedOrigin.origin
  ) {
    return undefined;
  }
  return parsedOrigin.origin;
}

export type LimitedBody =
  | { state: "ok"; text: string }
  | { state: "invalid" }
  | { state: "too-large" };

/**
 * Reads the request body as UTF-8, stopping (and cancelling the stream) as soon
 * as it exceeds `maxBytes`. A declared `content-length` above the limit is
 * rejected before any bytes are read.
 */
export async function readLimitedBody(
  request: Request,
  maxBytes: number,
): Promise<LimitedBody> {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    const parsedLength = Number(declaredLength);
    if (!Number.isSafeInteger(parsedLength) || parsedLength < 0) {
      return { state: "invalid" };
    }
    if (parsedLength > maxBytes) return { state: "too-large" };
  }

  if (!request.body) return { state: "ok", text: "" };

  let reader: ReadableStreamDefaultReader<Uint8Array>;
  try {
    reader = request.body.getReader();
  } catch {
    return { state: "invalid" };
  }
  const chunks: Uint8Array[] = [];
  let bodyLength = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      if (value.byteLength > maxBytes - bodyLength) {
        void reader.cancel().catch(() => undefined);
        return { state: "too-large" };
      }

      chunks.push(value);
      bodyLength += value.byteLength;
    }

    const bytes = new Uint8Array(bodyLength);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { state: "ok", text: new TextDecoder().decode(bytes) };
  } catch {
    return { state: "invalid" };
  } finally {
    reader.releaseLock();
  }
}
