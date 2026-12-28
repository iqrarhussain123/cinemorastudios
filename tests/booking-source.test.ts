import {test} from "node:test";
import assert from "node:assert/strict";
import {POST} from "../app/api/booking-source/route";
import {platform, utmSource} from "../lib/booking/source";
import {readSource} from "../lib/booking/source-cookie";

process.env.BOOKING_SOURCE_SECRET = "for-test-only";
const origin = "https://www.cinemorastudios.agency";
function makeRequest(cookie = "", allow = true, tag = "linkedin") {
  return new Request(origin+"/api/booking-source", {
    method:"POST", headers:{origin, "content-type":"application/json",cookie,referer:origin+"/booking?utm_source="+tag},
    body:JSON.stringify({allow,source:"instagram"}),
  });
}
test("a recognized campaign takes precedence and persists until consent is withdrawn or the visit ends",async()=>{
  const initial = await POST(makeRequest());
  assert.equal((await initial.json()).source,"linkedin");
  const header = initial.headers.get("set-cookie")!;
  assert.match(header,/HttpOnly/);
  assert.match(header,/Max-Age=1800/);
  const cookie = header.split(";")[0];
  const later = await POST(makeRequest(cookie,true,"instagram"));
  assert.equal((await later.json()).source,"linkedin");
  const optOut = await POST(makeRequest(cookie,false));
  assert.equal((await optOut.json()).source,null);
  assert.match(optOut.headers.get("set-cookie")!,/Max-Age=0/);
  const privateRequest=makeRequest(cookie);
  privateRequest.headers.set("sec-gpc","1");
  assert.equal(readSource(privateRequest),null);
});
test("normalize known sources and keep unknown values manual",()=>{
  assert.equal(platform(utmSource(new URLSearchParams("UTM_SOURCE=LinkedIn"))),"linkedin");
  assert.equal(platform("IG"),"instagram");
  for (const item of ["direct","referral","unknown","linkedin.example.test","name@example.com","__proto__"]) assert.equal(platform(item),null);
});
