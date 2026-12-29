import assert from "node:assert/strict";
import {createRequire} from "node:module";
import path from "node:path";
const require=createRequire(path.resolve(process.env.PD_TOOLS_DIR||"../podcast-verification-tools","package.json"));
const {chromium}=require("playwright");
const base=process.env.CHECK_SITE||"http://localhost:3100";
const browser=await chromium.launch({channel:"chrome",headless:true,args:["--disable-quic"]});
try {
 const page=await browser.newPage();
 page.setDefaultTimeout(15000);
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/api/insights",r=>r.fulfill({json:{ok:true}}));
 await page.route("**/api/availability**",r=>r.fulfill({json:{slots:[new Date(Date.now()+86400000).toISOString()]}}));
 await page.route("**/api/book",r=>r.abort());
 const field=page.getByLabel(/How did you find us/);
 const openForm=()=>page.locator('[data-insight="choose-time"]').first().click();
 const api = () => page.waitForResponse(r=>r.url().endsWith("/api/booking-source"));
 const go=async (route,referer)=>{
  for(let i=0;i<3;i++){
    try{await page.goto(base+route,{referer,waitUntil:"domcontentloaded"});return}
    catch(e){if(i===2)throw e;}
  }
 };
 const check=async expected=>{
  await page.waitForFunction(label=>Array.from(document.querySelectorAll("form select")).some(el=>el.value===label&&el.disabled),expected);
  assert.equal(await field.inputValue(),expected);
  assert.ok(await field.isDisabled());
 };
 await go("/booking?utm_source=LinkedIn","https://l.instagram.com/");
 await openForm();
 assert.ok(await field.isEnabled());
 assert.equal((await page.context().cookies()).filter(c=>c.name.endsWith("cinemora-source")).length,0);
 const approved=api();
 await page.getByText("Allow analytics",{exact:true}).click();
 const result=await approved;
 assert.equal(result.status(),200);
 assert.equal((await result.json()).source,"linkedin");
 await check("LinkedIn");
 const sourceCookie=(await page.context().cookies()).find(c=>c.name.endsWith("cinemora-source"));
 assert.ok(sourceCookie?.httpOnly);
 if(base.startsWith("https"))assert.ok(sourceCookie.secure);
 console.log("PASS UTM priority, no automatic tracking before consent, read-only LinkedIn on open form");
 for(const route of ["/booking","/booking?utm_source=instagram","/"]){
  const loaded=api();
  await go(route);
  assert.equal((await (await loaded).json()).source,"linkedin");
  await openForm();
  await check("LinkedIn");
 }
 console.log("PASS source retained across navigation and conflicting links, including homepage");
 await go("/privacy-policy");
 await page.getByRole("button",{name:"Analytics settings"}).click();
 const revoked=api();
 await page.getByText("No thanks",{exact:true}).click();
 await revoked;
 await go("/booking?utm_source=instagram");
 await openForm();
 assert.ok(await field.isEnabled());
 assert.equal((await page.context().cookies()).filter(c=>c.name.endsWith("cinemora-source")).length,0);
 await field.selectOption("YouTube");
 assert.equal(await field.inputValue(),"YouTube");
 console.log("PASS opt-out clears cookie and restores manual input");
 await page.evaluate(()=>localStorage.clear());
 await go("/booking","https://l.instagram.com/");
 const granted=api();
 await page.getByText("Allow analytics",{exact:true}).click();
 assert.equal((await (await granted).json()).source,"instagram");
 await openForm();
 await check("Instagram");
 console.log("PASS Instagram referrer without UTM");
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
