const MAX_ITEMS = 500;
export function isWorkspaceSnapshot(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return ["collections", "tasks", "flashcards"].every(key => Array.isArray(value[key]) &&
    value[key].length <= MAX_ITEMS && value[key].every(item => item && typeof item === "object" &&
      !Array.isArray(item) && typeof item.id === "string" && item.id.length > 0 && item.id.length <= 128));
}
