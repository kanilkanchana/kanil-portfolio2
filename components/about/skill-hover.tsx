"use client";

import {
  useCallback, useEffect, useId, useLayoutEffect, useRef, useState,
  type ButtonHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { SkillDetail } from "@/lib/skill-details";
import { SKILL_HOVER_DELAY, skillPopupPosition, startSkillDwell } from "@/lib/skill-hover-timing";

type InspectionMode = "hover" | "focus" | "touch";
type Inspection = {
  detail: SkillDetail;
  key: string;
  anchor: HTMLButtonElement;
  mode: InspectionMode;
};

export type BindSkill = (
  detail: SkillDetail, key: string, tabIndex?: number,
) => ButtonHTMLAttributes<HTMLButtonElement> & { "data-skill-trigger": string };

function cursorProgress(active: boolean, x?: number, y?: number) {
  window.dispatchEvent(new CustomEvent("portfolio-skill-dwell", {
    detail: { active, duration: SKILL_HOVER_DELAY, x, y },
  }));
}

function SkillPanel({
  entry, id, onEnter, onLeave,
}: {
  entry: Inspection;
  id: string;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{left:number;top:number;side:string} | null>(null);
  const reduce = useReducedMotion();
  const {detail, anchor} = entry;

  useLayoutEffect(() => {
    const place = () => {
      const node = panel.current;
      if (!node || !anchor.isConnected) return;
      const next = skillPopupPosition(anchor.getBoundingClientRect(), {
        width: node.offsetWidth, height: node.offsetHeight,
      }, { width: window.innerWidth, height: window.innerHeight });
      setPosition(previous => previous && previous.left === next.left && previous.top === next.top && previous.side === next.side ? previous : next);
    };
    place();
    const observer = new ResizeObserver(place);
    if (panel.current) observer.observe(panel.current);
    window.addEventListener("resize", place);
    return () => { observer.disconnect(); window.removeEventListener("resize", place); };
  }, [anchor]);

  return (
    <motion.div
      id={id}
      role="tooltip"
      data-skill-popup
      ref={panel}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      initial={reduce ? false : { opacity: 0, scale: 0.97, y: 7 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 5 }}
      transition={{ duration: reduce ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: "fixed",
        left: position?.left ?? 12,
        top: position?.top ?? 12,
        visibility: position ? "visible" : "hidden",
        width: "min(320px, calc(100vw - 24px))",
        maxHeight: "calc(100dvh - 24px)",
        transformOrigin: position?.side === "above" ? "bottom center" : "top center",
        zIndex: 90,
      }}
      className="pointer-events-auto overflow-y-auto rounded-2xl border border-cyan-300/25 bg-[#0b1420]/[0.98] p-4 text-left text-neutral-100 shadow-[0_16px_50px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:p-5"
    >
      <div className="flex items-center gap-3">
        <div aria-hidden="true" className={`flex size-11 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${detail.accent}`}>
          {detail.mark}
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-300/80">{detail.category}</p>
          <p className="mt-1 break-words text-base font-semibold text-white">{detail.title}</p>
        </div>
      </div>
      <p className="mt-4 border-t border-white/10 pt-3 text-sm leading-relaxed text-slate-300">{detail.description}</p>
      {detail.uses.length > 0 && <div className="mt-4">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">Typical uses</p>
        <div className="flex flex-wrap gap-1.5">
          {detail.uses.map(use => <span key={use} className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] leading-snug text-slate-200">{use}</span>)}
        </div>
      </div>}
      <div className="mt-4 flex items-center gap-1.5 border-t border-white/10 pt-3 text-[10px] text-slate-400">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-cyan-300"/>
        {entry.mode === "touch" ? "Tap outside to dismiss" : "Skill details"}
      </div>
    </motion.div>
  );
}

export function useSkillHover() {
  const [active, setActive] = useState<Inspection | null>(null);
  const [busy, setBusy] = useState(false);
  const activeRef = useRef<Inspection | null>(null);
  const pendingRef = useRef<Inspection | null>(null);
  const cancelDwell = useRef<(() => void) | null>(null);
  const closeTimer = useRef<number | null>(null);
  const lastPointer = useRef("");
  const uid = useId();
  const tooltipId = (key: string) => uid + "-skill-" + encodeURIComponent(key);

  const stopClose = useCallback(() => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }, []);
  const stopPending = useCallback(() => {
    pendingRef.current = null;
    const cancel = cancelDwell.current;
    cancelDwell.current = null;
    cancel?.();
  }, []);
  const close = useCallback(() => {
    stopClose();
    stopPending();
    activeRef.current = null;
    setActive(null);
    setBusy(false);
  }, [stopClose, stopPending]);
  const open = useCallback((entry: Inspection) => {
    stopClose();
    stopPending();
    activeRef.current = entry;
    setActive(entry);
    setBusy(true);
  }, [stopClose, stopPending]);
  const deferClose = useCallback(() => {
    stopClose();
    if (activeRef.current?.mode === "hover") {
      closeTimer.current = window.setTimeout(() => {
        closeTimer.current = null;
        if (activeRef.current?.mode === "hover") close();
      }, 180);
    }
  }, [stopClose, close]);

  useEffect(() => {
    const outside = (e: PointerEvent) => {
      const entry = activeRef.current ?? pendingRef.current;
      if (!entry) return;
      const target = e.target;
      if (target instanceof Node && entry.anchor.contains(target)) return;
      if (target instanceof Element && target.closest("[data-skill-popup]")) return;
      close();
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const onScroll = (e: Event) => {
      if (e.target instanceof Element && e.target.closest("[data-skill-popup]")) return;
      if (activeRef.current || pendingRef.current) close();
    };
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerleave", close);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("blur", close);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerleave", close);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("blur", close);
      stopClose();
      stopPending();
      activeRef.current = null;
    };
  }, [close, stopClose, stopPending]);

  const bind: BindSkill = (detail, key, tabIndex = 0) => ({
    type: "button",
    "data-skill-trigger": key,
    "aria-label": detail.title + ", view details",
    "aria-describedby": active?.key === key ? tooltipId(key) : undefined,
    tabIndex,
    onPointerEnter: e => {
      if (e.pointerType === "touch") return;
      const anchor = e.currentTarget;
      if (activeRef.current?.anchor === anchor) { stopClose(); return; }
      close();
      const entry: Inspection = { detail, key, anchor, mode: "hover" };
      pendingRef.current = entry;
      setBusy(true);
      const x = e.clientX, y = e.clientY;
      cancelDwell.current = startSkillDwell(() => {
        if (pendingRef.current !== entry) return;
        if (!anchor.isConnected || !anchor.matches(":hover")) { close(); return; }
        open(entry);
      }, (loading: boolean) => cursorProgress(loading, x, y));
    },
    onPointerLeave: e => {
      if (e.pointerType === "touch") return;
      if (pendingRef.current?.anchor === e.currentTarget) close();
      else if (activeRef.current?.anchor === e.currentTarget) deferClose();
    },
    onPointerDown: e => { lastPointer.current = e.pointerType; },
    onFocus: e => {
      if (e.currentTarget.matches(":focus-visible")) {
        open({ detail, key, anchor: e.currentTarget, mode: "focus" });
      }
    },
    onBlur: e => {
      if (activeRef.current?.anchor === e.currentTarget && activeRef.current.mode === "focus") close();
    },
    onClick: e => {
      const anchor = e.currentTarget;
      const isTouch = lastPointer.current === "touch";
      lastPointer.current = "";
      if (isTouch) {
        if (activeRef.current?.anchor === anchor && activeRef.current.mode === "touch") close();
        else open({ detail, key, anchor, mode: "touch" });
      } else if (e.detail === 0) {
        open({ detail, key, anchor, mode: "focus" });
      }
    },
  });

  const popup = typeof document !== "undefined" ? createPortal(
    <AnimatePresence>
      {active && <SkillPanel key={active.key} entry={active} id={tooltipId(active.key)}
        onEnter={stopClose} onLeave={deferClose}/>}
    </AnimatePresence>,
    document.body,
  ) : null;

  return { bind, busy, popup };
}
