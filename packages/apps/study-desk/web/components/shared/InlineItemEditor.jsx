"use client";
import { useState } from "react";
import { uid } from "../../lib/model";
import { useWorkspace } from "../../lib/workspace-context";
export default function InlineItemEditor({kind,item}) {
 const {workspace,updateWorkspace}=useWorkspace();
 const [form,setForm]=useState(item),[saving,setSaving]=useState(false),[message,setMessage]=useState(""),[newId]=useState(uid);
 const card=kind==="flashcards",creating=!item.id;
 const field=(key,value)=>{setForm(c=>({...c,[key]:value}));setMessage("");};
 async function save(e){e.preventDefault();if(saving)return;setSaving(true);setMessage("");
 try{const saved={...form,id:item.id||newId};
 await updateWorkspace(c=>({...c,[kind]:creating?[saved,...c[kind].filter(x=>x.id!==saved.id)]:c[kind].map(x=>x.id===item.id?saved:x)}));
 if(creating){window.location.assign((card?"/flashcards/":"/schoolwork/")+"?id="+encodeURIComponent(saved.id));return;}setMessage("Changes saved.");
 }catch(error){setMessage(error.message||"Could not save changes. Please retry.");}finally{setSaving(false);}}
 return <form className="panel inline-item-editor" onSubmit={save}><h2>{creating?"Create":"Edit"} {card?"flashcard":"schoolwork"}</h2><fieldset disabled={saving}>
 {card?<><label>Question<input required maxLength={200} value={form.front||""} onChange={e=>field("front",e.target.value)}/></label><label>Answer<textarea required maxLength={1000} value={form.back||""} onChange={e=>field("back",e.target.value)}/></label></>:
 <><label>Title<input required maxLength={120} value={form.title||""} onChange={e=>field("title",e.target.value)}/></label><label>Subject<input maxLength={120} value={form.subject||""} onChange={e=>field("subject",e.target.value)}/></label><label>Due date<input type="date" value={form.due||""} onChange={e=>field("due",e.target.value)}/></label><label>Notes<textarea maxLength={4000} value={form.note||""} onChange={e=>field("note",e.target.value)}/></label></>}
 <label>Study space<select value={form.collection_id||""} onChange={e=>field("collection_id",e.target.value)}><option value="">Unfiled</option>{workspace.collections.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
 <button className="primary" type="submit">{saving?"Saving…":creating?"Create":"Save changes"}</button></fieldset>{message&&<p role="status">{message}</p>}</form>;
}
