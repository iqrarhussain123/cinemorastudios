import { NextRequest, NextResponse } from "next/server";
import { DateTime } from "luxon";
import { bookingConfig } from "@/lib/booking/config";
import { computeAvailableSlots } from "@/lib/booking/google/calendar";

export async function GET(req: NextRequest) {
 const date=req.nextUrl.searchParams.get("date");
 const zone=req.nextUrl.searchParams.get("timezone")||bookingConfig.hostTimezone;
 const start=DateTime.fromISO(date||"",{zone}).startOf("day");
 if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!start.isValid)
  return NextResponse.json({error:"Please choose a valid date and time zone."},{status:400});
 try{
  const end=start.plus({days:1});
  const first=start.setZone(bookingConfig.hostTimezone).toISODate()!;
  const last=end.minus({milliseconds:1}).setZone(bookingConfig.hostTimezone).toISODate()!;
  const groups=await Promise.all([...new Set([first,last])].map(computeAvailableSlots));
  const slots=[...new Set(groups.flat())].filter(iso=>{
   const time=DateTime.fromISO(iso).toMillis();
   return time>=start.toMillis()&&time<end.toMillis();
  }).sort();
  return NextResponse.json({slots},{headers:{"Cache-Control":"private, no-store"}});
 }catch{
  return NextResponse.json({error:"Could not load availability right now."},{status:502});
 }
}
