"use client";
import { useCms } from "./cms-context";
export function CvLink({footer=false}:{footer?:boolean}) {
  if (!useCms().cv?.visible) return null;
  return <a href="/cv" download="Kanil-Kanchana-CV.pdf" className={footer?
    "mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200 hover:underline":
    "inline-flex w-full items-center justify-center gap-2 rounded-full border border-cyan-300/50 bg-cyan-300/10 px-5 py-3 font-medium text-cyan-100 transition hover:bg-cyan-300/20 md:w-auto"}>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>
    Download CV
  </a>
}
