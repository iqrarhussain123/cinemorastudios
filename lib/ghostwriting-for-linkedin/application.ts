export { offerPrices, revenues, readiness, parseContact, parseAttribution } from "@/lib/podcast-distribution/application";
export type { Contact, Attribution } from "@/lib/podcast-distribution/application";
import { offerPrices, revenues, readiness } from "@/lib/podcast-distribution/application";
export const followers = ["Under 500", "500–5,000", "5,000+"] as const;
export type Qualification = { product: string; offerPrice: string; followers: string; revenue: string; readiness: string };
export function isQualified(answers: Qualification): boolean {
  // The supplied form rules use $1,000+, even though marketing targets $2,000+.
  return offerPrices.slice(1).some(value => value === answers.offerPrice) &&
    followers.slice(1).some(value => value === answers.followers) &&
    revenues.slice(1).some(value => value === answers.revenue) &&
    readiness.slice(0, 2).some(value => value === answers.readiness);
}
export function parseQualification(input: Record<string, unknown>): Qualification | null {
  const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";
  const answers = { product: text(input.product, 1000), offerPrice: text(input.offerPrice, 60), followers: text(input.followers, 60), revenue: text(input.revenue, 60), readiness: text(input.readiness, 60) };
  if (!answers.product || !offerPrices.some(value => value === answers.offerPrice) || !followers.some(value => value === answers.followers) || answers.revenue !== "Prefer to discuss on the call" && !revenues.some(value => value === answers.revenue) || !readiness.some(value => value === answers.readiness)) return null;
  return answers;
}
