import {createRequire} from "node:module";
import path from "node:path";
import assert from "node:assert/strict";
const require=createRequire(path.resolve("../podcast-verification-tools","package.json"));
const {chromium}=require("playwright");
const base=process.env.CHECK_SITE||"https://www.cinemorastudios.agency";
const b=await chromium.launch({channel:"chrome",headless:true,args:["--disable-quic"]});
try{
const page=await b.newPage({viewport:{width:1366,height:900},reducedMotion:"reduce"});
for(const route of ["/","/podcast-distribution","/ghostwriting-for-linkedin","/booking"]){
const errors=[];page.on("pageerror",e=>errors.push(e.message));
for(let attempt=0;attempt<3;attempt++){
  try { await page.goto(base+route,{waitUntil:"networkidle"}); break; }
  catch(error){if(attempt===2) throw error;}
}
assert.ok(await page.locator("h1").count()>=1);
assert.deepEqual(errors,[]);
if(route==="/") {
assert.equal(await page.getByText("Alycia Chapman",{exact:true}).count()>0,true);
assert.equal(await page.getByText("Cinemora helped both me",{exact:false}).count(),0);
}
if(route==="/podcast-distribution") {
assert.ok((await page.content()).includes("tim-advice"));
assert.equal(await page.getByText("Cinemora helped both me",{exact:false}).count(),0);
}
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
console.log("Verified",route);

}
const r=await fetch(base+"/assets/shared/reels/seth-sternberg.mp4",{headers:{Range:"bytes=0-1023"}});
assert.equal(r.status,206);assert.equal((await r.arrayBuffer()).byteLength,1024);console.log("Video byte ranges OK");
}finally{await b.close()}
