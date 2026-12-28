async function request(path, options = {}) {
  const response = await fetch(path, { ...options,
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers }, cache: "no-store" });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(payload.error || "Request failed"); error.status = response.status; throw error; }
  return payload;
}
export const apiGet = path => request(path);
export const apiPost = (path, body) => request(path, { method: "POST", body: JSON.stringify(body) });
