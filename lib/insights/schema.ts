export const pages = ["/", "/booking", "/privacy-policy", "/terms-of-service", ...["/podcast-distribution", "/ghostwriting-for-linkedin"].flatMap(p => [p,p+"/apply",p+"/thank-you"])];
export const measuredPage = (path:string) => typeof path==="string" && (path==="/journal" || pages.includes(path) || /^\/(?:journal|pages)\/[a-z0-9][a-z0-9-]{0,62}$/.test(path));
export const kinds = ["visit","view","visible","click","video_click","video_start","video_25","video_50","video_75","video_end","unmute","scroll","engaged","contact","application","slot","booking","booking_error","availability_error"] as const;
export type Kind = typeof kinds[number];
export const dimensions = ["first","source","medium","campaign","content","entry","device","visitor","page","section","item","cta"] as const;
export type Metric = Record<typeof dimensions[number],string> & {kind:Kind};
export type Traffic = Pick<Metric,"first"|"source"|"medium"|"campaign"|"content"|"entry"|"visitor">;

export function slug(value: string | null | undefined) {
  if (!value || /@|https?:|\d{7}/i.test(value)) return "";
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").slice(0,64).replace(/^-|-$/g,"");
}

export function parseTraffic(input: unknown): Traffic | null {
  if (!input || typeof input !== "object") return null;
  const v = input as Traffic;
  if (!measuredPage(v.entry) || !["new","returning"].includes(v.visitor)) return null;
  for (const field of [v.first,v.source,v.medium,v.campaign,v.content]) {
    if (typeof field !== "string" || slug(field) !== field) return null;
  }
  if (!v.first || !v.source) return null;
  return { first:v.first,source:v.source,medium:v.medium,campaign:v.campaign,content:v.content,entry:v.entry,visitor:v.visitor };
}

export function parseMetric(input: unknown): Metric | null {
  const traffic = parseTraffic(input);
  const v = input as Metric;
  if (!traffic || !kinds.includes(v.kind) || !measuredPage(v.page) || !["mobile","tablet","desktop"].includes(v.device)) return null;
  if ([v.section,v.item].some(s => typeof s !== "string" || s !== slug(s))) return null;
  const cta = v.cta ?? "";
  if (typeof cta !== "string" || slug(cta) !== cta) return null;
  return {...traffic,kind:v.kind,page:v.page,device:v.device,section:v.section,item:v.item,cta};
}
