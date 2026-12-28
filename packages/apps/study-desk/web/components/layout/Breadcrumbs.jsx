"use client";
import { breadcrumbTrail } from "../../lib/breadcrumbs";
export default function Breadcrumbs({path,id,workspace}) {
 const trail=breadcrumbTrail(path,id,workspace);
 return <nav className="crumb" aria-label="Breadcrumb"><ol className="crumb-trail">
 {trail.map((entry,index)=><li key={entry.href||"current"} className={index===trail.length-1?"crumb-leaf":""}>
 {index>0&&<span className="crumb-divider" aria-hidden="true">/</span>}
 <div className="crumb-record">{entry.type&&<span className="crumb-kind">{entry.type}</span>}
 {index===trail.length-1?<span className="crumb-title" aria-current="page" title={entry.label}>{entry.label}</span>:<a href={entry.href} title={entry.label}>{entry.label}</a>}</div>
 </li>)}</ol></nav>;
}
