"use client";

import { useEffect, useRef, type FC } from "react";

export const CursorOrbit: FC = () => {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const progress = useRef<SVGCircleElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let loading = false;
    let dwellAnimation: Animation | null = null;
    let x = -100, y = -100, followX = -100, followY = -100;
    const animate = () => {
      // Keep the loading arc centered on the actual cursor during dwell.
      followX = loading ? x : followX + (x - followX) * 0.18;
      followY = loading ? y : followY + (y - followY) * 0.18;
      if (ring.current) ring.current.style.transform = `translate3d(${followX}px,${followY}px,0) translate(-50%,-50%)`;
      frame = requestAnimationFrame(animate);
    };
    const move = (event: PointerEvent) => {
      x = event.clientX; y = event.clientY;
      if (dot.current) {
        dot.current.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
        dot.current.classList.add("kanil-cursor--visible");
      }
      ring.current?.classList.add("kanil-cursor-ring--visible");
      ring.current?.classList.toggle("kanil-cursor-ring--hover", Boolean((event.target as Element | null)?.closest("a, button, input, textarea, [role=button]")));
    };
    const resetDwell = () => {
      loading = false;
      dwellAnimation?.cancel();
      dwellAnimation = null;
      if (progress.current) progress.current.style.opacity = "0";
    };
    const dwell = (event: Event) => {
      const detail = (event as CustomEvent<{active: boolean; duration?: number; x?: number; y?: number}>).detail;
      resetDwell();
      if (!detail?.active || !progress.current) return;
      loading = true;
      if (typeof detail.x === "number" && Number.isFinite(detail.x)) x = detail.x;
      if (typeof detail.y === "number" && Number.isFinite(detail.y)) y = detail.y;
      ring.current?.classList.add("kanil-cursor-ring--visible", "kanil-cursor-ring--hover");
      progress.current.style.opacity = "1";
      dwellAnimation = progress.current.animate(
        [{ strokeDashoffset: "100" }, { strokeDashoffset: "0" }],
        { duration: detail.duration ?? 1000, easing: "linear", fill: "forwards" }
      );
    };
    const hide = () => {
      resetDwell();
      dot.current?.classList.remove("kanil-cursor--visible");
      ring.current?.classList.remove("kanil-cursor-ring--visible");
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    window.addEventListener("portfolio-skill-dwell", dwell);
    window.addEventListener("blur", hide);
    frame = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      window.removeEventListener("portfolio-skill-dwell", dwell);
      window.removeEventListener("blur", hide);
      resetDwell();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <>
    <div ref={ring} className="kanil-cursor-ring" aria-hidden="true">
      <svg viewBox="0 0 52 52" className="pointer-events-none absolute inset-0 size-full overflow-visible">
        <circle ref={progress} cx="26" cy="26" r="24" pathLength="100" fill="none"
          stroke="#67e8f9" strokeWidth="2.6" strokeLinecap="round"
          strokeDasharray="100 100" strokeDashoffset="100" transform="rotate(-90 26 26)"
          style={{ opacity: 0, filter: "drop-shadow(0 0 3px #22d3ee)" }}/>
      </svg>
    </div>
    <div ref={dot} className="kanil-cursor" aria-hidden="true" />
  </>;
};
