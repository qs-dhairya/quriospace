export function json(body, status = 200) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}
export async function readJson(request, maxBytes = 100000) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) throw new TypeError("Expected JSON");
  const raw = await request.text();
  if (raw.length > maxBytes) throw new RangeError("Request too large");
  const value = JSON.parse(raw);
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new TypeError("Invalid request");
  return value;
}
export const isSameOrigin = (request, url) => request.headers.get("origin") === url.origin;
