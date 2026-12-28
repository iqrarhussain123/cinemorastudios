import {createRequire} from "node:module";
import path from "node:path";
import assert from "node:assert/strict";
import {mkdirSync} from "node:fs";
const require=createRequire(path.resolve("../podcast-verification-tools","package.json"));
const {chromium}=require("playwright");
const base=process.env.CHECK_SITE||"http://localhost:3100";
const b=await chromium.launch({channel:"chrome",headless:true,args:["--disable-quic"]});
mkdirSync(".cloudflare/booking-check",{recursive:true});
try {
 const p=await b.newPage();
 for(const width of [1440,1024,768,390,360]){
  await p.setViewportSize({width,height:1000});
  const errors=[];p.on("pageerror",e=>errors.push(e.message));
  await p.route("**/api/availability**",r=>{
   const date=new URL(r.request().url()).searchParams.get("date");
   r.fulfill({json:{slots:Array.from({length:48},(_,i)=>new Date(Date.parse(date+"T00:00:00Z")+i*1800000).toISOString())}});
  });
  for(let attempt=0;attempt<3;attempt++){try{await p.goto(base+"/booking",{waitUntil:"networkidle"});break}catch(e){if(attempt===2)throw e}}
  await p.locator('[data-insight="choose-time"]').first().waitFor();
  assert.equal(await p.locator('[data-insight="choose-time"]').count(),12);
  const first=await p.locator('[data-insight="choose-time"]').first().innerText();
  await p.getByRole("button",{name:"Next times",exact:true}).click();
  assert.notEqual(await p.locator('[data-insight="choose-time"]').first().innerText(),first);
  await p.getByLabel("Time of day").selectOption("afternoon");
  assert.equal(await p.locator('[data-insight="choose-time"]').count(),12);
  const overflow=()=>p.evaluate(()=>({
   horizontal:document.documentElement.scrollWidth>innerWidth,
   panels:[...document.querySelectorAll(".booking-scheduler *")].filter(el=>["auto","scroll"].includes(getComputedStyle(el).overflowY)&&el.scrollHeight>el.clientHeight+2).map(el=>el.className)
  }));
  assert.deepEqual(await overflow(),{horizontal:false,panels:[]});
  if([1440,390].includes(width))await p.screenshot({path:".cloudflare/booking-check/"+width+"-calendar.png",fullPage:true});
  await p.locator('[data-insight="choose-time"]').first().click();
  assert.equal(await p.locator("form input[type=email]").count(),1);
  assert.equal(await p.locator(".booking-calendar").count(),0);
  assert.deepEqual(await overflow(),{horizontal:false,panels:[]});
  if([1440,390].includes(width))await p.screenshot({path:".cloudflare/booking-check/"+width+"-form.png",fullPage:true});
  await p.getByRole("button",{name:"‹ Back",exact:true}).click();
  await p.locator('[data-insight="choose-time"]').first().waitFor();
  assert.deepEqual(errors,[]);
  console.log("PASS",width,"date/time pagination, filtering, full-width form, back navigation, no nested scrolling");

 }
}finally{await b.close()}
