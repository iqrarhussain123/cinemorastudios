"use client";
import { Intake } from "../booking/Intake";
import { trackGhostwriting } from "./tracking";
import { CONTACT_EMAIL } from "@/lib/ghostwriting-for-linkedin/config";
export function ApplicationForm(){return <Intake offer="ghostwriting" track={trackGhostwriting} email={CONTACT_EMAIL}/>;}
