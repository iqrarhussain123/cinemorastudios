import type { ReactNode } from "react";
import { PodcastTracking } from "@/components/podcast-distribution/tracking";
import "./podcast-distribution.css";

export default function PodcastLayout({ children }: { children: ReactNode }) {
  return <div className="pd-scope"><PodcastTracking />{children}</div>;
}
