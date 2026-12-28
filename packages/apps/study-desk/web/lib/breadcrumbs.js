export function breadcrumbTrail(path,id,workspace) {
 const trail=[{label:"Home",href:"/"}];
 const section=({"/collections":["Study spaces","collections"],"/tasks":["My work","tasks"],"/schoolwork":["My work","tasks"],"/flashcards":["Flashcards","flashcards"],"/study-room":["Study room"],"/settings":["Settings"]})[path];
 if(!section)return trail;
 const route=path==="/schoolwork"?"/tasks/":path+"/";
 const item=section[1]&&id&&id!=="new"?workspace[section[1]].find(x=>x.id===id):null;
 const space=item?.collection_id?workspace.collections.find(x=>x.id===item.collection_id):null;
 if(space&&section[1]!=="collections"){
   trail.push({label:"Study spaces",href:"/collections/"},{label:space.title,href:"/collections/?id="+encodeURIComponent(space.id)});
 }else{trail.push({label:section[0],href:route});}
 if(item||id==="new")trail.push({label:item?(item.title||item.front||"Untitled"):(section[1]==="flashcards"?"New flashcard":section[1]==="tasks"?"New task":"New study space")});
 return trail;
}
