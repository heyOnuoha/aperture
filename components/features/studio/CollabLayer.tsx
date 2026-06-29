"use client";

import { FC, useEffect, useRef } from "react";
import { useUser } from "@/hooks/useUser";
import { useCollab } from "@/hooks/useCollab";
import { useDiagramStore } from "@/store/diagramStore";
import { useViewStore } from "@/store/viewStore";

/** Overlay that shares the local cursor and renders collaborators' cursors. Sits
 *  over the canvas (pointer-events-none) and converts between world/screen using
 *  the current viewport, so cursors line up regardless of each viewer's pan/zoom. */
export const CollabLayer: FC = () => {
  const { user } = useUser();
  const currentId = useDiagramStore((s) => s.currentId);
  const view = useViewStore((s) => s.view);
  const ref = useRef<HTMLDivElement>(null);

  const name = user?.email?.split("@")[0] ?? "Guest";
  const { online, cursors, sendCursor } = useCollab(currentId || null, name);

  useEffect(() => {
    const el = ref.current;
    if (!el || !currentId) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        const v = useViewStore.getState().view;
        sendCursor({ x: (e.clientX - r.left - v.x) / v.z, y: (e.clientY - r.top - v.y) / v.z });
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => { window.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, [currentId, sendCursor]);

  if (!currentId) return null;

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {online > 1 && (
        <div className="absolute right-3 top-3 rounded-full border border-line bg-card px-2.5 py-1 font-mono text-[11px] text-ink-soft shadow-sm">
          <span className="text-accent">●</span> {online} editing
        </div>
      )}
      {cursors.map((c) => (
        <div key={c.id} className="absolute flex items-center gap-1" style={{ left: c.x * view.z + view.x, top: c.y * view.z + view.y }}>
          <svg width="16" height="16" viewBox="0 0 16 16" style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,.3))" }}>
            <path d="M1 1 L1 12 L4.5 8.5 L7 14 L9 13 L6.5 7.5 L11 7 Z" fill={c.color} stroke="#fff" strokeWidth="1" />
          </svg>
          <span className="rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ background: c.color }}>{c.name}</span>
        </div>
      ))}
    </div>
  );
};
