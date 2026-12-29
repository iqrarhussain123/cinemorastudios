import type { ReactNode } from "react";
import { GhostwritingTracking } from "@/components/ghostwriting-for-linkedin/tracking";
import "../podcast-distribution/podcast-distribution.css";
import "./ghostwriting.css";

export default function GhostwritingLayout({ children }: { children: ReactNode }) {
  return <div className="pd-scope gw-scope"><GhostwritingTracking />{children}</div>;
}
