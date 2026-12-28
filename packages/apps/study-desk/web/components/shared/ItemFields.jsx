export default function ItemFields({ kind, form, field, collections }) {
  const card = kind === "flashcards", collection = kind === "collections";
  return <>
    {card ? <><label>Question<input required maxLength={200} value={form.front || ""} onChange={e => field("front", e.target.value)} /></label>
      <label>Answer<textarea required maxLength={1000} value={form.back || ""} onChange={e => field("back", e.target.value)} /></label></>
      : <label>{collection ? "Name" : "Title"}<input required maxLength={120} value={form.title || ""} onChange={e => field("title", e.target.value)} /></label>}
    {!collection && <label>Study space<select value={form.collection_id || ""} onChange={e => field("collection_id", e.target.value)}>
      <option value="">Unfiled</option>{collections.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>}
    {kind === "tasks" && <><label>Subject<input maxLength={120} value={form.subject || ""} onChange={e => field("subject", e.target.value)} /></label>
      <label>Due date<input type="date" value={form.due || ""} onChange={e => field("due", e.target.value)} /></label>
      <label>Notes<textarea maxLength={4000} value={form.note || ""} onChange={e => field("note", e.target.value)} /></label></>}
  </>;
}
