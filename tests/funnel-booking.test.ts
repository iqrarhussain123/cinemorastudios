import { test } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { google } from "googleapis";
import { DateTime } from "luxon";
import { POST } from "../app/api/book/route";
import { parseMetric } from "../lib/insights/schema";
import { sourceCookie } from "../lib/booking/source-cookie";
import { bookingConfig } from "../lib/booking/config";

test("the host receives the call brief and Meet link. The attendee and analytics do not receive the brief", async t => {
  for(const name of ["GOOGLE_CLIENT_ID","GOOGLE_CLIENT_SECRET","GOOGLE_REFRESH_TOKEN","GMAIL_REFRESH_TOKEN"]) process.env[name]="fake-for-test";
  process.env.ALERT_EMAIL="host@example.test";
  const services = google as unknown as {calendar: () => unknown; gmail: () => unknown};
  const sent:string[]=[];
  const events:string[]=[];
  t.mock.method(services,"calendar",()=>({
    freebusy:{query:async()=>({data:{calendars:{primary:{busy:[]}}}})},
    events:{insert:async(input:unknown)=>{events.push(JSON.stringify(input));return {data:{id:"booking-test",hangoutLink:"https://meet.google.com/mock-call"}}}}
  }));
  t.mock.method(services,"gmail",()=>({users:{messages:{
    send:async({requestBody}:{requestBody:{raw:string}})=>{sent.push(Buffer.from(requestBody.raw,"base64url").toString());return {data:{id:"mock-message"}}},
    modify:async()=>({})
  }}}));
  const startISO=DateTime.now().setZone(bookingConfig.hostTimezone).plus({days:2}).startOf("day").plus({hours:12}).toUTC().toISO();
  process.env.BOOKING_SOURCE_SECRET="for-test-only";
  const traffic={first:"linkedin",source:"instagram",entry:"/podcast-distribution",visitor:"returning",medium:"social",campaign:"launch",content:"bio"};
  for(const offer of ["podcast","ghostwriting"]){
    const contact={name:"Test Founder",email:"founder@example.test",socialUrl:"https://linkedin.com/in/test-founder"};
    const application={...contact,offer,applicationId:"12345678-1234-1234-1234-123456789012",product:"Private <test> product",offerPrice:"$1,000–$5,000",episodes:"2–4",followers:"5,000+",revenue:"Under $10K",readiness:"Yes",qualified:true};
    const res=await POST(new NextRequest("http://localhost:3100/api/book",{method:"POST",body:JSON.stringify({...contact,application,startISO,traffic})}));
    assert.equal(res.status,200);
    const message=sent.at(-1)!;
    assert.match(message,/Join Google Meet/);
    assert.match(message,/https:\/\/meet.google.com\/mock-call/);
    assert.match(message,/Private &lt;test&gt; product/);
    assert.match(message,/Booking source: instagram/);
    assert.match(message,/First source: linkedin/);
    assert.match(message,offer==="podcast"?/Episodes per month: 2–4/:/LinkedIn followers: 5,000\+/);
    assert.match(message,/Fit: Follow up/);
    assert.doesNotMatch(events.at(-1)!,/Private|instagram|10K|Follow up/);
    assert.doesNotMatch(message.split("BEGIN:VCALENDAR")[1],/Private|instagram|10K|Follow up/);
    const metric=parseMetric({...traffic,kind:"booking",item:offer,section:"",device:"desktop",page:"/booking",application});
    assert.ok(metric);
    assert.doesNotMatch(JSON.stringify(metric),/Private|founder@example|10K|Follow up/);
  }
  const visitCookie = sourceCookie("linkedin").split(";")[0];
  const request = (body: object, cookie = "") => POST(new NextRequest("http://localhost:3100/api/book", {
    method:"POST", headers:{cookie}, body:JSON.stringify({name:"Test Founder", email:"visitor@example.test",startISO,...body}),
  }));
  assert.equal((await request({traffic,manualSource:"Facebook"},visitCookie)).status,200);
  assert.match(sent.at(-1)!, /Found us via: LinkedIn \(detected\)/);
  assert.match(sent.at(-1)!, /Booking source: linkedin/);
  assert.doesNotMatch(sent.at(-1)!, /Facebook/);
  assert.doesNotMatch(events.at(-1)!, /LinkedIn|Facebook|instagram/);
  assert.equal((await request({manualSource:"YouTube"},visitCookie)).status,200);
  assert.match(sent.at(-1)!, /Found us via: LinkedIn/);
  assert.doesNotMatch(sent.at(-1)!, /YouTube/);
  assert.equal((await request({manualSource:"YouTube",traffic:null})).status,200);
  assert.match(sent.at(-1)!, /YouTube \(self-reported\)/);
  assert.doesNotMatch(events.at(-1)!, /YouTube/);
});
