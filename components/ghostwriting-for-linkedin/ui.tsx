import { Copy } from "@/components/managed";
import { APPLICATION_PATH, CTA_LABEL } from "@/lib/ghostwriting-for-linkedin/config";
export function CTA({ className = "" }: { className?: string }) {
  return <a className={`pd-button ${className}`} href={APPLICATION_PATH}><Copy page="ghost" field="button">{CTA_LABEL}</Copy><span aria-hidden="true">↗</span></a>;
}
export function SectionEnd() { return <div className="pd-section-action"><CTA /></div>; }
