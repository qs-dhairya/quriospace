"use client";
import {useState,useEffect,useRef} from "react";
export default function FlashcardRunner({cards,onClose}){
 const [index,setIndex]=useState(0),[revealed,setRevealed]=useState(false),[scores,setScores]=useState({});
 const panel=useRef(null);useEffect(()=>{panel.current?.scrollIntoView({block:"start",behavior:"smooth"});},[]);
 const card=cards[index],known=Object.values(scores).filter(v=>v===true).length,reviewed=Object.keys(scores).length;
 function go(i){setIndex(i);setRevealed(false);}
 function score(v){setScores(s=>({...s,[card.id]:v}));if(index<cards.length-1)go(index+1);}
 return <section ref={panel} className="panel flashcard-runner" aria-label="Flashcard practice session">
 <div className="section-heading"><div><p className="eyebrow">PRACTICE SESSION</p><h2>Flashcard runner</h2></div><button onClick={onClose}>Close</button></div>
 <p role="status">Score: {known} / {reviewed} correct · {reviewed} / {cards.length} reviewed</p>
 {card?<><article className="flashcard-study-card"><span className="eyebrow">{revealed?"ANSWER":"QUESTION"} · {index+1} / {cards.length}</span>
 <div className="flashcard-study-text">{revealed?card.back:card.front}</div><button className="primary" onClick={()=>setRevealed(v=>!v)}>{revealed?"Show question":"Reveal answer"}</button></article>
 {revealed&&<div className="actions"><button onClick={()=>score(false)}>Needs practice</button><button className="primary" onClick={()=>score(true)}>Got it</button></div>}
 <div className="actions runner-controls"><button disabled={index===0} onClick={()=>go(index-1)}>← Previous</button><button disabled={index>=cards.length-1} onClick={()=>go(index+1)}>Next →</button><button onClick={()=>{setScores({});go(0);}}>Reset score</button></div></>:<p>No flashcards to practice yet.</p>}</section>;
}
