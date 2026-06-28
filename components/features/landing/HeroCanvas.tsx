"use client";

import { PointerEvent as RPointerEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { IPort, Side } from "@/interfaces/canvas.interface";
import { IPoint } from "@/interfaces/common.interface";
import { NodeType } from "@/interfaces/node.interface";
import { bezierPath } from "@/lib/geometry";
import { styleFor } from "@/lib/constants";

const W = 168;
const H = 56;

interface IAnchor {
  id: string;
  label: string;
  type: NodeType;
  fx: number; // 0..1 of available width
  fy: number; // 0..1 of available height
}

const NODES: IAnchor[] = [
  { id: "client", label: "Client", type: "client", fx: 0.0, fy: 0.08 },
  { id: "gateway", label: "API Gateway", type: "gateway", fx: 0.04, fy: 0.5 },
  { id: "cdn", label: "Edge CDN", type: "cdn", fx: 0.0, fy: 0.92 },
  { id: "queue", label: "Event Queue", type: "queue", fx: 1.0, fy: 0.08 },
  { id: "db", label: "Postgres", type: "database", fx: 0.96, fy: 0.5 },
  { id: "cache", label: "Redis", type: "cache", fx: 1.0, fy: 0.92 },
];

const EDGES: [string, string][] = [
  ["client", "queue"],
  ["gateway", "db"],
  ["gateway", "queue"],
  ["cdn", "cache"],
  ["client", "db"],
];

const IDX: Record<string, number> = Object.fromEntries(NODES.map((n, i) => [n.id, i]));

const port = (p: IPoint, side: Side): IPort => {
  switch (side) {
    case "top": return { x: p.x + W / 2, y: p.y, nx: 0, ny: -1 };
    case "bottom": return { x: p.x + W / 2, y: p.y + H, nx: 0, ny: 1 };
    case "left": return { x: p.x, y: p.y + H / 2, nx: -1, ny: 0 };
    default: return { x: p.x + W, y: p.y + H / 2, nx: 1, ny: 0 };
  }
};

const sidesFor = (a: IPoint, b: IPoint): [Side, Side] => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy) * 0.7) return dx >= 0 ? ["right", "left"] : ["left", "right"];
  return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"];
};

/** Gentle idle bob so the canvas feels alive (skipped for the dragged node). */
const drift = (i: number, t: number): IPoint => ({
  x: 5 * Math.sin(t * 0.8 + i * 1.7),
  y: 6 * Math.cos(t * 0.66 + i * 1.7),
});

interface ISpring { x: number; y: number; vx: number; vy: number }

/** A live, draggable mini-canvas: real node cards joined by the studio's Bézier
 *  connectors, which spring/wiggle as you drag and carry animated flow dashes. */
export function HeroCanvas() {
  const wrap = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [pos, setPos] = useState<Record<string, IPoint>>({});
  const [ready, setReady] = useState(false);
  const [, setTick] = useState(0);

  const posRef = useRef(pos);
  posRef.current = pos;
  const tRef = useRef(0);
  const springs = useRef<Record<string, ISpring>>({});
  const drag = useRef<{ id: string; dx: number; dy: number; rl: number; rt: number } | null>(null);

  /** Rendered position = base + idle drift (unless this node is being dragged). */
  const render = (id: string): IPoint => {
    const b = posRef.current[id];
    if (drag.current?.id === id) return b;
    const d = drift(IDX[id], tRef.current);
    return { x: b.x + d.x, y: b.y + d.y };
  };

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight;
      setSize({ w, h });
      setPos((cur) => {
        if (Object.keys(cur).length) return cur;
        const next: Record<string, IPoint> = {};
        NODES.forEach((n) => { next[n.id] = { x: n.fx * (w - W), y: n.fy * (h - H) }; });
        return next;
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const id = requestAnimationFrame(() => setReady(true));
    return () => { ro.disconnect(); cancelAnimationFrame(id); };
  }, []);

  // continuous loop: advance time (idle drift) + spring the wire midpoints
  useEffect(() => {
    let raf = 0;
    const K = 0.18, D = 0.72;
    const loop = (now: number) => {
      tRef.current = now / 1000;
      if (Object.keys(posRef.current).length) {
        const sp = springs.current;
        EDGES.forEach(([f, t], i) => {
          const a = render(f), b = render(t);
          const [s1, s2] = sidesFor(a, b);
          const p1 = port(a, s1), p2 = port(b, s2);
          const gx = (p1.x + p2.x) / 2, gy = (p1.y + p2.y) / 2;
          const key = `${f}-${t}-${i}`;
          let s = sp[key];
          if (!s) { s = { x: gx, y: gy, vx: 0, vy: 0 }; sp[key] = s; }
          s.vx = (s.vx + (gx - s.x) * K) * D;
          s.vy = (s.vy + (gy - s.y) * K) * D;
          s.x += s.vx; s.y += s.vy;
        });
        setTick((n) => (n + 1) % 1e6);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onDown = (e: RPointerEvent<HTMLDivElement>, id: string) => {
    e.preventDefault();
    const r = wrap.current!.getBoundingClientRect();
    const p = render(id);
    drag.current = { id, dx: e.clientX - (r.left + p.x), dy: e.clientY - (r.top + p.y), rl: r.left, rt: r.top };
    setPos((cur) => ({ ...cur, [id]: p })); // freeze drift offset into base on grab
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const x = Math.max(0, Math.min(e.clientX - d.rl - d.dx, size.w - W));
    const y = Math.max(0, Math.min(e.clientY - d.rt - d.dy, size.h - H));
    setPos((cur) => ({ ...cur, [d.id]: { x, y } }));
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    drag.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  return (
    <div ref={wrap} className="pointer-events-none absolute inset-0 hidden md:block">
      <svg
        className="absolute inset-0 h-full w-full overflow-visible transition-opacity duration-700"
        style={{ opacity: ready ? 1 : 0 }}
      >
        {ready && EDGES.map(([f, t], i) => {
          const a = pos[f] && render(f), b = pos[t] && render(t);
          if (!a || !b) return null;
          const [s1, s2] = sidesFor(a, b);
          const p1 = port(a, s1), p2 = port(b, s2);
          const s = springs.current[`${f}-${t}-${i}`];
          const gx = (p1.x + p2.x) / 2, gy = (p1.y + p2.y) / 2;
          const dx = s ? s.x - gx : 0, dy = s ? s.y - gy : 0;
          const dpath = bezierPath(p1, p2, dx, dy);
          return (
            <g key={i}>
              <path d={dpath} fill="none" stroke="rgb(var(--edge) / 0.4)" strokeWidth={2.5} strokeLinecap="round" />
              <path d={dpath} fill="none" stroke="rgb(var(--accent))" strokeWidth={2.5} strokeLinecap="round" strokeDasharray="2 10" className="animate-flow" />
            </g>
          );
        })}
      </svg>

      {NODES.map((n, i) => {
        if (!pos[n.id]) return null;
        const p = render(n.id);
        const st = styleFor(n.type);
        return (
          <div
            key={n.id}
            className="animate-popIn pointer-events-auto absolute flex cursor-grab touch-none select-none items-center gap-2.5 rounded-2xl border-2 bg-card px-3 shadow-[0_8px_24px_rgba(40,30,80,.12)] active:cursor-grabbing"
            style={{ left: p.x, top: p.y, width: W, height: H, borderColor: st.c, animationDelay: `${0.15 + i * 0.08}s` }}
            onPointerDown={(e) => onDown(e, n.id)}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[9px] text-[15px]" style={{ background: st.chip, color: st.c }}>
              {st.glyph}
            </span>
            <span className="font-display text-[13px] font-semibold text-ink">{n.label}</span>
          </div>
        );
      })}
    </div>
  );
}
