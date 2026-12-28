export function breadcrumbTrail(path,id,workspace) {
 const trail=[{type:"Workspace",label:"Home",href:"/"}];
 const section=({"/collections":["Study spaces","Study space","collections"],"/tasks":["My work","Task","tasks"],"/schoolwork":["My work","Task","tasks"],"/flashcards":["Flashcards","Flashcard","flashcards"],"/study-room":["Study room","Study room"],"/settings":["Settings","Settings"]})[path];
 if(!section)return trail;
 const route=path==="/schoolwork"?"/tasks/":path+"/";
 const item=section[2]&&id&&id!=="new"?workspace[section[2]].find(x=>x.id===id):null;
 const space=item?.collection_id?workspace.collections.find(x=>x.id===item.collection_id):null;
 if(space&&section[2]!=="collections"){
   trail.push({type:"Study spaces",label:"Study spaces",href:"/collections/"},{type:"Study space",label:space.title,href:"/collections/?id="+encodeURIComponent(space.id)});
 }else{trail.push({type:section[0],label:section[0],href:route});}
 if(item||id==="new")trail.push({type:section[1],label:item?(item.title||item.front||"Untitled"):"New "+section[1].toLowerCase()});
 return trail;
}
