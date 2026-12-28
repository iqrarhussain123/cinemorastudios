import { NextRequest, NextResponse } from "next/server";
import { appendFile, mkdir, readFile, readdir, unlink } from "node:fs/promises";
import path from "node:path";
import { parseMetric } from "@/lib/insights/schema";

export const runtime = "nodejs";
const root = path.join(process.cwd(),".insights");
const redis = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;
const local = process.env.NODE_ENV !== "production" && !(redis && token);
const day = (offset=0) => new Date(Date.now()-offset*86400000).toISOString().slice(0,10);
const respond = (body:object,status=200) => NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex"}});

async function execute(commands:(string|number)[][]) {
  if (!redis?.startsWith("https://") || !token) throw new Error("Missing store");
  const response=await fetch(redis+"/pipeline",{method:"POST",cache:"no-store",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(commands)});
  if (!response.ok) throw new Error("Write failed");
  const rows: {result:unknown;error?:string}[]=await response.json();
  if (rows.some(row=>row.error)) throw new Error("Invalid pipeline");
  return rows;
}

export async function POST(req:NextRequest) {
  const host=(req.headers.get("x-forwarded-host")||req.headers.get("host"))?.split(",")[0].trim();
  const origin=req.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host!==host || req.headers.get("sec-fetch-site")==="cross-site") return respond({},403);
  if (!req.headers.get("content-type")?.startsWith("application/json") || Number(req.headers.get("content-length"))>24000) return respond({},400);
  const events=await req.json().catch(()=>null);
  if (!Array.isArray(events)||!events.length||events.length>20) return respond({},400);
  const counts = new Map<string,number>();
  for (const raw of events) {
    const metric=parseMetric(raw);
    if (!metric) return respond({},400);
    const field=JSON.stringify(metric);
    counts.set(field,(counts.get(field)??0)+1);
  }
  try {
    const date=day();
    if (local) {
      await mkdir(root,{recursive:true});
      await appendFile(path.join(root,date+".jsonl"), JSON.stringify([...counts])+"\n");
      for(const file of await readdir(root)) if (/^\d{4}-\d\d-\d\d\.jsonl$/.test(file)&&file.slice(0,10)<=day(90)) await unlink(path.join(root,file)).catch(()=>{});
    } else {
      const key="cinemora:v1:"+date;
      await execute([...Array.from(counts,([field,n])=>["HINCRBY",key,field,n]),["EXPIREAT",key,Date.parse(date)/1000+90*86400]]);
    }
    return respond({ok:true});
  } catch {return respond({error:"Measurement store unavailable."},503);}
}

export async function GET(req:NextRequest) {
  const secret=process.env.INSIGHTS_REPORT_TOKEN;
  const loopback=local && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.get("host")??"");
  if (!(loopback && !secret) && (!secret || req.headers.get("authorization")!=="Bearer "+secret)) return respond({error:"Report access required."},401);
  const days=Math.min(90,Math.max(1,Number(req.nextUrl.searchParams.get("days"))||7));
  const dates=Array.from({length:days},(_,i)=>day(i));
  const output:object[]=[];
  try {
    for(let i=0;i<dates.length;i+=7) {
      const group=dates.slice(i,i+7);
      const data=local?null:await execute(group.map(d=>["HGETALL","cinemora:v1:"+d]));
      for(const [j,date] of group.entries()){
        const total=new Map<string,number>();
        if (!data) {
          const lines=await readFile(path.join(root,date+".jsonl"),"utf8").catch(()=>"");
          for(const line of lines.split("\n").filter(Boolean)) for(const [key,n] of JSON.parse(line)) total.set(key,(total.get(key)??0)+n);
        } else {
          const pairs=data[j].result as string[];
          for(let x=0;x<pairs.length;x+=2) total.set(pairs[x],Number(pairs[x+1]));
        }
        for(const [key,count] of total) output.push({...JSON.parse(key),date,count});
      }
    }
    return respond({rows:output,storage:local?"Local preview":"Redis"});
  }catch{return respond({error:"Report storage is unavailable."},503);}
}
