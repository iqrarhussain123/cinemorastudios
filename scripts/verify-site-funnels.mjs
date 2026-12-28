import {fixture} from "./form-fixture.mjs";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import path from "node:path";
const require = createRequire(path.resolve(process.env.PD_TOOLS_DIR || "../podcast-verification-tools","package.json"));
const {chromium}=require("playwright");
const root=process.env.CHECK_SITE || "http://localhost:3100";
const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-quic']});
try{
 for(const [offer,route] of [["podcast","podcast-distribution"],["ghostwriting","ghostwriting-for-linkedin"]]){
 const page=await b.newPage({viewport:{width:offer==="podcast"?390:1366,height:850},reducedMotion:"reduce"});
 page.setDefaultTimeout(11000);
 const metrics=[],errors=[];
 let booking;
 page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/api/insights",async r=>{metrics.push(...r.request().postDataJSON());await r.fulfill({json:{ok:true}})});
 await page.route("**/api/availability**",r=>r.fulfill({json:{slots:[new Date(Date.now()+3600000*24).toISOString()]}}));
 await fixture(page,b=>{booking=b});
 await page.goto(root+"/"+route+"?utm_source=instagram&utm_medium=social&utm_campaign=creator&utm_content=bio");
 await page.waitForSelector(".measurement-prompt");
 assert.equal(metrics.length,0);
 await page.getByText("Allow analytics",{exact:true}).click();
 assert.equal(await page.locator("h1").count(),1);
 assert.equal(await page.locator("#faq details").count(),10);
 const graph=await page.locator("script[type='application/ld+json']").evaluateAll(nodes=>nodes.flatMap(n=>JSON.parse(n.textContent)["@graph"]));
 assert.equal(graph.filter(el=>el["@type"]==="FAQPage").length,1);
 assert.equal(graph.find(el=>el["@type"]==="FAQPage").mainEntity.length,10);
 assert.equal(await page.locator("link[rel=canonical]").getAttribute("href"),"https://www.cinemorastudios.agency/"+route);
 if(offer==="ghostwriting"){
   await page.locator(".gw-founder-reels .pd-reel-play").first().click();
   await page.waitForFunction(()=>document.querySelector('dialog[open] video')?.currentTime>0.2);
   await page.keyboard.press("Escape");
 }
 await page.waitForTimeout(200);
 await page.locator(offer==="podcast"?".pd-hero .pd-button":".gw-hero .pd-button").click();
 await page.locator('[name="name"]').fill("Test Founder");
 await page.locator('[name="email"]').fill("founder@example.test");
 await page.locator('[name="socialUrl"]').fill("https://linkedin.com/in/test-founder");
 await page.getByRole("button",{name:"Continue",exact:true}).click();
 await page.locator('[name="product"]').fill("Private business description");
 await page.locator('[name="offerPrice"]').selectOption({index:2});
 await page.locator(offer==="podcast"?'[name="episodes"]':'[name="followers"]').selectOption({index:2});
 await page.locator('[name="revenue"]').selectOption({index:offer==="podcast"?1:3});
 await page.locator('[name="readiness"]').selectOption({index:1});
 await page.getByRole("button",{name:"Choose a time"}).click();
 await page.waitForURL(root+"/booking#"+offer);
 await page.locator('[data-insight="choose-time"]').first().click();
 assert.equal(await page.locator("form input[type=email]").inputValue(),"founder@example.test");
 assert.equal(await page.locator('form select').count(),0);
 await page.getByText("Found us via Instagram",{exact:true}).waitFor();
 await page.getByRole("button",{name:"Confirm booking"}).click();
 await page.waitForURL(root+"/"+route+"/thank-you");
 await page.waitForFunction(()=>window.dataLayer?.some(e=>e.event==="Schedule"));
 assert.equal(booking.application.product,"Private business description");
 assert.equal(booking.application.qualified,offer==="ghostwriting");
 assert.equal(booking.traffic.source,"instagram");
 assert.equal(booking.notes,"");
 assert.equal(await page.evaluate(()=>sessionStorage.getItem("cinemora-booking-application")),null);
 await page.waitForTimeout(1800);
 for(const kind of ["visit","view","visible","click","application","slot","booking",...(offer==="ghostwriting"?["video_click","video_start"]:[])]) assert.ok(metrics.some(e=>e.kind===kind),kind+" missing");
 assert.ok(metrics.some(e=>e.kind==="click" && e.page==="/"+route),"Landing CTA missing");
 assert.doesNotMatch(JSON.stringify(metrics),/founder@example|private-business|test-founder/);
 assert.deepEqual(errors,[]);
 console.log("PASS",route,metrics.length,"safe metrics, attribution, booking, confirmation, FAQ schema");
 await page.goto(root+"/booking");
 await page.locator('[data-insight="choose-time"]').first().click();
 assert.equal(await page.locator("form select").count(),4);

 }
}finally{await b.close()}
