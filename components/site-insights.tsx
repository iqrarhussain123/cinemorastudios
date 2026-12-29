"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { choose, consent, onChoice } from "@/lib/insights/client";
import { observeSite } from "@/lib/insights/observe";
import { pages } from "@/lib/insights/schema";
import "./site-insights.css";

export function SiteInsights() {
  const path = usePathname();
  const enabled = useSyncExternalStore(onChoice,consent,()=>undefined);
  const [settings,setSettings] = useState(false);
  useEffect(()=>{
    if (enabled && !document.getElementById('studio-preview') && pages.includes(path)) return observeSite(path);
  },[path,enabled]);
  if (enabled === undefined || !pages.includes(path)) return null;
  const save = (value:boolean) => {choose(value);setSettings(false);};
  if (enabled !== null && !settings) return path === "/privacy-policy" ?
    <button type="button" data-private className="measurement-settings" onClick={()=>setSettings(true)}>Analytics settings</button> : null;
  return <aside data-private aria-label="Analytics preferences" className={path === "/booking" ? "measurement-prompt measurement-booking" : "measurement-prompt"}>
    <p>May we count visits, clicks and video views by country, browser language and device? If you book, we’ll include the source of your visit with your booking. <a href="/privacy-policy">Privacy & settings</a></p>
    <div><button type="button" onClick={()=>save(false)}>No thanks</button><button type="button" onClick={()=>save(true)}>Allow analytics</button></div>
  </aside>;
}
