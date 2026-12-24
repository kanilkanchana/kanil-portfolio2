export type PortfolioCV = { path:string; visible:boolean; size:number; updated:string };
export const CV_LIMIT = 4_000_000;
export function validCV(value: unknown): value is PortfolioCV {
  const cv = value as Partial<PortfolioCV> | undefined;
  return !!cv && typeof cv.path === "string" &&
    /^[a-f0-9-]{36}\/[a-f0-9-]{36}\.pdf$/i.test(cv.path) &&
    typeof cv.visible === "boolean" && typeof cv.updated === "string" &&
    Number.isFinite(Date.parse(cv.updated)) && typeof cv.size === "number" &&
    cv.size > 0 && cv.size <= CV_LIMIT;
}
export async function checkCV(file:File) {
  if (!file.size || file.size > CV_LIMIT) return "Choose a non-empty PDF up to 4 MB.";
  if (file.type !== "application/pdf" || !/\.pdf$/i.test(file.name) ||
      await file.slice(0,5).text() !== "%PDF-" ||
      !(await file.slice(-1024).text()).includes("%%EOF")) return "Choose a valid PDF document.";
  return null;
}
