"use client";
import { useState, useSyncExternalStore, useEffect, useRef, type CSSProperties } from "react";
import type { BookingConfig } from "@/lib/booking/config";
import { record } from "@/lib/insights/client";
import { BrandPanel } from "./BrandPanel";
import { Calendar } from "./Calendar";
import { TimeSlotList } from "./TimeSlotList";
import { BookingForm } from "./BookingForm";
import "./scheduler.css";

function todayKey() {
 const d=new Date();
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}

const subscribe = () => () => {};
const localCalendar = () => JSON.stringify({date:todayKey(),zone:Intl.DateTimeFormat().resolvedOptions().timeZone});
const serverCalendar = () => "";

import { useContent } from "../managed";
export function BookingWidget({config,className=""}:{config:BookingConfig;className?:string}) {
 const calendar=useSyncExternalStore(subscribe,localCalendar,serverCalendar);
 const local=calendar?JSON.parse(calendar):null;
 const [chosenDate,setSelectedDate]=useState("");
 const selectedDate=chosenDate||local?.date||"";
 const copy=useContent("booking");
  const [selectedSlot,setSelectedSlot]=useState<string|null>(null);
 const [chosenTimezone,setTimezone]=useState("");
 const timezone=chosenTimezone||local?.zone||config.hostTimezone;
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{if(selectedSlot){heading.current?.focus({preventScroll:true});heading.current?.scrollIntoView({block:"nearest",behavior:"smooth"});}},[selectedSlot]);
 const style={"--accent":config.accentColor} as CSSProperties;
 return <div style={style} className={["booking-scheduler",className].join(" ")}>
   <BrandPanel config={config} timezone={timezone} onTimezoneChange={tz=>{setTimezone(tz);setSelectedSlot(null)}}/>
   <div className="booking-workspace">
    <div className="booking-step-heading">
     <span className="booking-eyebrow">LET’S TALK ABOUT YOUR NEXT STEP</span>
     <h2 data-field="prompt" ref={heading} tabIndex={-1}>{selectedSlot?"Confirm your call":copy.prompt || "Find a time that works for you"}</h2>
     <p data-field="hint">{selectedSlot?"A few details and you’re all set.":copy.hint || "Choose a date, then pick a time. All times are local to you."}</p>
     <ol className="booking-steps" aria-label="Booking progress">
      <li aria-current={!selectedSlot?"step":undefined}><span>1</span> Date &amp; time</li>
      <li aria-current={selectedSlot?"step":undefined}><span>2</span> Your details</li>
     </ol>
    </div>
    <div className={selectedSlot?"booking-stage booking-stage-form":"booking-stage"}>
     {selectedSlot?<BookingForm slotISO={selectedSlot} timezone={timezone} onBack={()=>setSelectedSlot(null)}/>:
      selectedDate?<><Calendar selectedDate={selectedDate} onSelectDate={setSelectedDate} workingDays={config.workingDays} bookableDaysAhead={config.bookableDaysAhead}/>
       <TimeSlotList key={selectedDate+timezone} date={selectedDate} timezone={timezone} onSelectSlot={slot=>{record("slot");setSelectedSlot(slot)}}/></>:<p role="status">Loading your local calendar…</p>}
    </div>
   </div>
 </div>;
}
