// Explicitly authorized real production booking. Run once per test.
import {createRequire} from "node:module";
import path from "node:path";
import {writeFileSync,existsSync} from "node:fs";
const out=".cloudflare/real-booking-result.json";
if(existsSync(out)) throw Error("A booking attempt was already recorded. Inspect it before proceeding.");
const require=createRequire(path.resolve("../podcast-verification-tools","package.json"));
const {chromium}=require("playwright");
const b=await chromium.launch({channel:"chrome",headless:true,args:["--disable-quic"]});
const marker="Cinemora Booking Test "+new Date().toISOString().slice(0,16);
try{
 const page=await b.newPage({viewport:{width:1440,height:1050},timezoneId:"America/Los_Angeles"});
 page.setDefaultTimeout(45000);
 for(let attempt=0;attempt<3;attempt++){
 try{await page.goto("https://www.cinemorastudios.agency/booking",{waitUntil:"networkidle"});break}
 catch(error){if(attempt===2)throw error}
 }
 const tomorrow=new Date(Date.now()+86400000);
 const day=new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",day:"numeric"}).format(tomorrow);
 await page.locator('[data-insight="choose-date"]').getByText(day,{exact:true}).click();
 await page.locator('[data-insight="choose-time"]').first().waitFor();
 const slots=page.locator('[data-insight="choose-time"]');
 const labels=await slots.allTextContents();
 const index=labels.findIndex(s=>/10:00.*am/i.test(s));
 await slots.nth(index>=0?index:0).click();
 const form=page.locator("form");
 await form.getByLabel("Name",{exact:true}).fill(marker);
 await form.getByLabel("Email",{exact:true}).fill("iqrarworksatkeenint@gmail.com");
 const selects=form.locator("select");
 for(let i=0;i<await selects.count();i++) await selects.nth(i).selectOption({index:1});
 await form.locator("textarea").fill("Authorized website booking verification. TEST ONLY. No meeting attendance required. Checking Calendar event, Google Meet and confirmation emails.");
 const responsePromise=page.waitForResponse(r=>r.url().endsWith("/api/book")&&r.request().method()==="POST");
 writeFileSync(out,JSON.stringify({marker,stage:"submitting",attendee:"iqrarworksatkeenint@gmail.com"}));
 await page.getByRole("button",{name:"Confirm booking",exact:true}).click();
 const response=await responsePromise;
 const data=await response.json();
 const result={marker,attendee:"iqrarworksatkeenint@gmail.com",status:response.status(),...data,request:response.request().postDataJSON()};
 writeFileSync(out,JSON.stringify(result,null,2));
 console.log(JSON.stringify({status:result.status,eventId:result.eventId,meetLink:result.meetLink,error:result.error,startISO:result.request.startISO}));
 if(!response.ok()) process.exitCode=1;
 else {await page.getByText("You’re booked!",{exact:true}).waitFor();console.log("Production confirmation screen verified.");}
} finally {await b.close()}
