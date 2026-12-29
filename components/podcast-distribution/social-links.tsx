import { socialProfiles } from "@/lib/podcast-distribution/config";

export function SocialLinks({ name }: { name: string }) {
  const profiles = socialProfiles[name] ?? {};
  if (!profiles.linkedin && !profiles.instagram) return null;
  return <span className="pd-socials" role="group" aria-label={`${name} social profiles`}>
    {(["linkedin", "instagram"] as const).map(platform => {
      const href = profiles[platform];
      if (!href) return null;
      const label = platform === "linkedin" ? "LinkedIn" : "Instagram";
      const icon = platform === "linkedin" ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9v11M5 5v.1M10 20V9h4v2c2-3 6-2 6 2v7M14 12v8" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></svg>;
      return <a className="pd-social-link" key={platform} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} on ${label}`}>{icon}<span>{label}</span></a>;
    })}
  </span>;
}
