import type { Project } from "@/types/portfolio-types";

export const areas = ["AI & ML", "Computer Vision", "Web", "Backend", "Mobile", "Desktop", "Other"] as const;
export type Area = typeof areas[number];

export function projectAreas(p: Project): Area[] {
  const manual = areas.filter(a => p.areas?.includes(a));
  if (manual.length) return manual;
  const text = [p.category, p.title, p.description, ...p.tags.map(t => t.name)].join(" ");
  const found: Area[] = [];
  const vision = /\b(computer vision|image processing|object detection|opencv|yolo\d*)\b/i.test(text);
  if (vision || /\b(ai|ml|artificial intelligence|machine learning|deep learning|nlp|onnx|neural networks?)\b/i.test(text)) found.push("AI & ML");
  if (vision) found.push("Computer Vision");
  if (/\b(web|websites?|full[ -]?stack|laravel|next\.js|react)\b/i.test(text)) found.push("Web");
  if (/\b(back[ -]?end|full[ -]?stack|laravel|node\.js|rest apis?)\b/i.test(text)) found.push("Backend");
  if (/\b(android|mobile|ios|flutter)\b/i.test(text)) found.push("Mobile");
  if (/\b(desktop|windows|wpf|winforms)\b/i.test(text)) found.push("Desktop");
  return found.length ? found : ["Other"];
}
