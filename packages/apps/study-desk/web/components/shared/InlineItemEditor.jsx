"use client";
import ItemFields from "./ItemFields";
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
 if(creating){window.location.assign((card?"/flashcards/":"/tasks/")+"?id="+encodeURIComponent(saved.id));return;}setMessage("Changes saved.");
 }catch(error){setMessage(error.message||"Could not save changes. Please retry.");}finally{setSaving(false);}}
 return <form className="panel inline-item-editor" onSubmit={save}><h2>{creating?"Create":"Edit"} {card?"flashcard":"task"}</h2><fieldset disabled={saving}>
 <ItemFields kind={kind} form={form} field={field} collections={workspace.collections}/>
 <button className="primary" type="submit">{saving?"Saving…":creating?"Create":"Save changes"}</button></fieldset>{message&&<p role="status">{message}</p>}</form>;
}
