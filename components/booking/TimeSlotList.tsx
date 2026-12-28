"use client";

import { record } from "@/lib/insights/client";

import { useEffect, useState } from "react";

const PAGE_SIZE=12;
type Period="all"|"morning"|"afternoon"|"evening"|"night";
export function TimeSlotList({date,timezone,onSelectSlot}:{date:string;timezone:string;onSelectSlot:(iso:string)=>void}) {
 const [slots,setSlots]=useState<string[]|null>(null);
 const [error,setError]=useState("");
 const [use24h,setUse24h]=useState(false);
 const [period,setPeriod]=useState<Period>("all");
 const [page,setPage]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  fetch("/api/availability?date="+date+"&timezone="+encodeURIComponent(timezone),{signal:controller.signal})
   .then(async r=>{const data=await r.json();if(!r.ok||data.error)throw Error("Could not load availability right now.");return data})
   .then(data=>setSlots(data.slots??[]))
   .catch(err=>{if(!controller.signal.aborted){record("availability_error");setError(err.message);setSlots([])}});
  return ()=>controller.abort();
 },[date,timezone]);
 const hour=(iso:string)=>Number(new Intl.DateTimeFormat("en-GB",{hour:"numeric",hourCycle:"h23",timeZone:timezone}).format(new Date(iso)));
 const filtered=(slots??[]).filter(iso=>{
  const h=hour(iso);
  return period==="all" || (period==="morning"&&h>=6&&h<12) || (period==="afternoon"&&h>=12&&h<18) || (period==="evening"&&h>=18) || (period==="night"&&h<6);
 });
 const pages=Math.ceil(filtered.length/PAGE_SIZE);
 const selectedPage=Math.min(page,Math.max(0,pages-1));
 const visible=filtered.slice(selectedPage*PAGE_SIZE,(selectedPage+1)*PAGE_SIZE);
 const format=(iso:string)=>new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit",hour12:!use24h,timeZone:timezone}).format(new Date(iso));
 const label=new Date(date+"T12:00:00").toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
 return <section className="booking-times" aria-label="Available times" aria-busy={slots===null}>
  <div className="booking-times-heading"><h3>{label}</h3><div className="booking-hour-toggle" aria-label="Time format">
   <button type="button" aria-pressed={!use24h} onClick={()=>setUse24h(false)}>12h</button>
   <button type="button" aria-pressed={use24h} onClick={()=>setUse24h(true)}>24h</button>
  </div></div>
  <label className="booking-period"><span>Time of day</span><select value={period} onChange={e=>{setPeriod(e.target.value as Period);setPage(0)}}>
   <option value="all">All times</option><option value="morning">Morning · 6 am–12 pm</option><option value="afternoon">Afternoon · 12–6 pm</option><option value="evening">Evening · 6 pm–12 am</option><option value="night">Night · 12–6 am</option>
  </select></label>
  <div className="booking-time-grid">
   {visible.map(iso=><button key={iso} type="button" data-insight="choose-time" onClick={()=>onSelectSlot(iso)}>{format(iso)}</button>)}
  </div>
  {slots===null&&<p className="booking-empty" role="status">Finding available times…</p>}
  {error&&<p className="booking-empty" role="alert">{error} <a className="underline" href="mailto:iqrar@cinemorastudios.agency?subject=Strategy%20call">Email Iqrar to arrange a call</a></p>}
  {!error&&slots!==null&&!filtered.length&&<p className="booking-empty" role="status">{slots.length?"No times in this part of the day. Try another time of day.":"No times available. Please choose another date."}</p>}
  {pages>1&&<nav className="booking-times-pagination" aria-label="More available times">
   <button type="button" disabled={selectedPage===0} onClick={()=>setPage(selectedPage-1)} aria-label="Previous times">←</button>
   <span aria-live="polite">{selectedPage*PAGE_SIZE+1}–{Math.min((selectedPage+1)*PAGE_SIZE,filtered.length)} of {filtered.length} times</span>
   <button type="button" disabled={selectedPage>=pages-1} onClick={()=>setPage(selectedPage+1)} aria-label="Next times">→</button>
  </nav>}
  <p className="booking-timezone-note">Times shown in {timezone.replaceAll("_"," ")}</p>
 </section>;
}
