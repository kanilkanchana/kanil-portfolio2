// Shared timing and viewport-safe placement for skill inspection.
export const SKILL_HOVER_DELAY = 1000;

export function startSkillDwell(onReady, onProgress) {
  let pending = true;
  onProgress(true);
  const timer = setTimeout(() => {
    if (!pending) return;
    pending = false;
    onProgress(false);
    onReady();
  }, SKILL_HOVER_DELAY);
  return () => {
    if (!pending) return;
    pending = false;
    clearTimeout(timer);
    onProgress(false);
  };
}

export function skillPopupPosition(anchor, panel, viewport) {
  const inset = 12;
  const gap = 10;
  const clamp = (n, min, max) => Math.max(min, Math.min(Math.max(min, max), n));
  const above = anchor.top - inset - gap;
  const below = viewport.height - anchor.bottom - inset - gap;
  const side = above >= panel.height || above >= below ? "above" : "below";
  return {
    left: clamp(anchor.left + anchor.width / 2 - panel.width / 2, inset, viewport.width - panel.width - inset),
    top: clamp(side === "above" ? anchor.top - panel.height - gap : anchor.bottom + gap,
      inset, viewport.height - panel.height - inset),
    side,
  };
}
