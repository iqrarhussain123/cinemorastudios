"use client";
import { useEffect,useState } from "react";
import type { Kind,Metric } from "@/lib/insights/schema";
import "./report.css";

type Row=Metric & {count:number;date:string};
const filters=["source","campaign","page","device","visitor"] as const;
function sum(rows:Row[],kind:Kind){return rows.reduce((s,r)=>s+(r.kind===kind?r.count:0),0)}
function Table({title,rows,group,columns}:{title:string;rows:Row[];group:(r:Row)=>string;columns:[Kind,string][]}) {
  const data=new Map<string,Partial<Record<Kind,number>>>();
  for(const row of rows) {
    if(!columns.some(([k])=>k===row.kind)) continue;
    const key=group(row)||"Unspecified";
    const totals=data.get(key)??{};
    totals[row.kind]=(totals[row.kind]??0)+row.count;
    data.set(key,totals);
  }
  const first=columns[0][0];
  const sorted=[...data].sort((a,b)=>title==="Activity by day" ? b[0].localeCompare(a[0]) : (b[1][first]??0)-(a[1][first]??0));
  return <section><h2>{title}</h2>{!sorted.length?<p>No matching activity yet.</p>:<div className="report-scroll"><table><thead><tr><th scope="col">Breakdown</th>{columns.map(([key,label])=><th scope="col" key={key}>{label}</th>)}</tr></thead>
    <tbody>{sorted.map(([label,values])=><tr key={label}><th scope="row">{label}</th>{columns.map(([key])=><td key={key}>{values[key]??0}</td>)}</tr>)}</tbody></table></div>}</section>
}
export function Report(){
  const [days,setDays]=useState("7");
  const [key,setKey]=useState("");
  const [message,setMessage]=useState("Loading activity…");
  const [data,setData]=useState<Row[]|null>(null);
  const [filter,setFilter]=useState<Record<string,string>>({});
  async function load(period:string,secret:string){
    try{
      const r=await fetch("/api/insights?days="+period,{cache:"no-store",headers:secret?{Authorization:"Bearer "+secret}:{}});
      const json=await r.json();
      setMessage(r.ok?json.storage+" · Daily counts in UTC · Consenting visitors only":json.error);
      setData(r.ok?json.rows:null);
      setFilter({});
    }catch{setMessage("Unable to load report.");setData(null)}
  }
  useEffect(()=>{const id = setTimeout(()=>void load("7",""),0); return ()=>clearTimeout(id)},[]);
  const rows=(data??[]).filter(r=>filters.every(f=>!filter[f]||filter[f]===r[f]));
  const measures:[Kind,string][]=[["visit","Visits"],["view","Page views"],["click","Clicks"],["video_start","Video starts"],["application","Applications"],["booking","Bookings"]];
  const path=(r:Row)=>[r.page,r.section,r.item].filter(Boolean).join(" · ");
  return <main className="site-report" data-private><div className="report-inner">
    <header><div><p>Cinemora Studios</p><h1>Site insights</h1><p role="status">{message}</p></div>
    <form onSubmit={e=>{e.preventDefault();void load(days,key)}}>
      {!data&&<input type="password" placeholder="Report access token" aria-label="Report access token" value={key} onChange={e=>setKey(e.target.value)} />}
      <select aria-label="Reporting period" value={days} onChange={e=>{setDays(e.target.value);void load(e.target.value,key)}}>{[1,7,30,90].map(n=><option value={n} key={n}>{n===1?"Today":"Last "+n+" days"}</option>)}</select><button>Refresh</button>
    </form></header>
    {data&&<>
      <div className="report-filters">{filters.map(f=><label key={f}>{f}<select value={filter[f]??""} onChange={e=>setFilter({...filter,[f]:e.target.value})}><option value="">All</option>{[...new Set(data.map(r=>r[f]))].filter(Boolean).sort().map(v=><option key={v}>{v}</option>)}</select></label>)}</div>
      <div className="report-counts">{measures.map(([kind,name])=><div key={kind}>{name}<strong>{sum(rows,kind).toLocaleString()}</strong></div>)}</div>
      <Table title="From first source to booking" rows={rows} group={r=>r.first+" → "+r.source} columns={[["visit","Visits"],["contact","Contacts"],["application","Applications"],["slot","Times chosen"],["booking","Bookings"],["booking_error","Booking errors"],["availability_error","Calendar errors"]]}/>
      <Table title="Buttons and links by placement" rows={rows} group={path} columns={[["click","Clicks"],["visible","Appearances"]]}/>
      <Table title="Last booking or application button clicked" rows={rows.filter(r=>r.cta)} group={r=>r.cta} columns={[["booking","Bookings"],["slot","Times chosen"],["application","Applications"],["contact","Contacts"]]}/>
      <Table title="Video engagement" rows={rows} group={path} columns={[["video_click","Clicks"],["video_start","Starts"],["unmute","Unmutes"],["video_25","25%"],["video_50","50%"],["video_75","75%"],["video_end","Ends"]]}/>
      <Table title="Campaigns and creatives" rows={rows} group={r=>[r.source,r.medium,r.campaign,r.content].filter(Boolean).join(" · ")} columns={measures}/>
      <Table title="Landing pages" rows={rows} group={r=>r.entry} columns={measures}/>
      <Table title="Activity by day" rows={rows} group={r=>r.date} columns={measures}/>
      <Table title="Scroll depth and time on page" rows={rows.filter(r=>r.kind==="scroll"||r.kind==="engaged")} group={r=>r.page+" · "+r.item+(r.kind==="scroll"?"%":" seconds")} columns={[["scroll","Scrolls"],["engaged","Time reached"]]}/>
      <p>Visits start in a tab on entry, on a campaign change or after 30 minutes between pages. Appearances count controls at least half visible once per rendered element. Clicks can repeat. Video starts exclude silent previews. Bookings count browser confirmations. Check the calendar for the final total.</p>
    </>}
  </div></main>
}
