const preferenceKey = "study-desk-appearance";
export function readAppearance() {
  try {
    const value = JSON.parse(window.localStorage.getItem(preferenceKey) || "{}");
    return { theme: ["blue","mint","lilac","peach"].includes(value.theme) ? value.theme : "blue",
      font: ["system","serif","mono"].includes(value.font) ? value.font : "system" };
  } catch { return { theme: "blue", font: "system" }; }
}
export function rememberAppearance(value) {
  try { window.localStorage.setItem(preferenceKey, JSON.stringify({ theme: value.theme, font: value.font })); } catch {}
}
