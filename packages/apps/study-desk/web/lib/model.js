export const uid = () => crypto.randomUUID();
export const empty = () => ({ collections: [], tasks: [], flashcards: [], theme: "blue", font: "system" });
export function normalize(value) {
  const data = empty();
  if (!value || typeof value !== "object" || Array.isArray(value)) return data;
  for (const key of ["collections", "tasks", "flashcards"]) {
    if (!Array.isArray(value[key])) continue;
    data[key] = value[key].filter(item => item && typeof item === "object" && !Array.isArray(item))
      .map(item => ({ ...item, id: String(item.id || uid()), title: item.title || item.name || "",
        collection_id: item.collection_id || item.collectionId || "",
        front: item.front || item.question || "", back: item.back || item.answer || "" }));
  }
  if (["blue", "mint", "lilac", "peach"].includes(value.theme)) data.theme = value.theme;
  if (["system", "serif", "mono"].includes(value.font)) data.font = value.font;
  return data;
}
export const navigation = [
  { label: "Overview", href: "/" }, { label: "Collections", href: "/collections/" },
  { label: "Schoolwork", href: "/schoolwork/" }, { label: "Study room", href: "/study-room/" },
  { label: "Flashcards", href: "/flashcards/" }
];
