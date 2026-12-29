"use client";
import { Intake } from "../booking/Intake";
import { trackPodcast } from "./tracking";
import { PODCAST_EMAIL } from "@/lib/podcast-distribution/config";
export function ApplicationForm(){return <Intake offer="podcast" track={trackPodcast} email={PODCAST_EMAIL}/>;}
