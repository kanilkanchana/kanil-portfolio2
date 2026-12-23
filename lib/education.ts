import type { Experience } from "@/types/portfolio-types";

export function institution(item: Experience) {
  const nibm = /\bNIBM\b/i.test(item.job);
  const pathway = nibm && /HND.*Computer Science.*AI/i.test(item.title);
  return {
    logoUrl: item.logoUrl ?? (nibm ? "/education/nibm.png" : ""),
    university: item.university ?? (pathway ? "Coventry University" : ""),
    universityLogo: item.universityLogo ?? (pathway ? "/education/coventry.png" : ""),
  };
}
