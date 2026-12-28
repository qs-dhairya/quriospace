export const uid=()=>crypto.randomUUID();
export const empty=()=>({collections:[],tasks:[],flashcards:[],theme:"blue"});
export function normalize(v){const d=empty();if(!v||typeof v!=="object")return d;for(const k of ["collections","tasks","flashcards"])if(Array.isArray(v[k]))d[k]=v[k].filter(x=>x&&typeof x==="object").map(x=>({...x,id:String(x.id||uid()),title:x.title||x.name||"",collection_id:x.collection_id||x.collectionId||"",front:x.front||x.question||"",back:x.back||x.answer||""}));if(["blue","mint","lilac","peach"].includes(v.theme))d.theme=v.theme;return d;}
