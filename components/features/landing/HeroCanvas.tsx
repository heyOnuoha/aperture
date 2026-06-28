"use client";

import { PointerEvent as RPointerEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { IPort, Side } from "@/interfaces/canvas.interface";
import { IPoint } from "@/interfaces/common.interface";
import { IDiagramNode } from "@/interfaces/node.interface";
import { bezierPath, estimateH } from "@/lib/geometry";
import { NODE_W } from "@/lib/constants";
import { NodeCard } from "@/components/features/canvas/NodeCard";

const W = NODE_W;
const SIDES: Side[] = ["top", "right", "bottom", "left"];

const NODES: IDiagramNode[] = [
  { id: "client", label: "Client", type: "client", desc: "Web & mobile users", tags: ["users"] },
  { id: "gateway", label: "API Gateway", type: "gateway", desc: "Routes & rate-limits traffic", tags: ["edge", "auth"] },
  { id: "db", label: "Postgres", type: "database", desc: "Primary relational store", tags: ["postgres"] },
  { id: "cache", label: "Redis", type: "cache", desc: "Hot-key cache for reads", tags: ["redis"] },
];
const ANCHOR: Record<string, IPoint> = {
  client: { x: 0.0, y: 0.04 },
  gateway: { x: 0.54, y: 0.0 },
  db: { x: 0.56, y: 0.54 },
  cache: { x: 0.0, y: 0.62 },
};

const IDX: Record<string, number> = Object.fromEntries(NODES.map((n, i) => [n.id, i]));
const HEIGHT: Record<string, number> = Object.fromEntries(NODES.map((n) => [n.id, estimateH(n)]));
const GHOSTS = [
  { name: "Ada", color: "#14a89a", px: 0.6, py: 0.5 },
  { name: "Lin", color: "#d6469b", px: 2.3, py: 1.7 },
];

const port = (p: IPoint, side: Side, h: number): IPort => {
  switch (side) {
    case "top": return { x: p.x + W / 2, y: p.y, nx: 0, ny: -1 };
    case "bottom": return { x: p.x + W / 2, y: p.y + h, nx: 0, ny: 1 };
    case "left": return { x: p.x, y: p.y + h / 2, nx: -1, ny: 0 };
    default: return { x: p.x + W, y: p.y + h / 2, nx: 1, ny: 0 };
  }
};
const sidesFor = (a: IPoint, b: IPoint): [Side, Side] => {
  const dx = b.x - a.x, dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy) * 0.7) return dx >= 0 ? ["right", "left"] : ["left", "right"];
  return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"];
};
const drift = (i: number, t: number): IPoint => ({ x: 4 * Math.sin(t * 0.8 + i * 1.7), y: 5 * Math.cos(t * 0.66 + i * 1.7) });

interface ISpring { x: number; y: number; vx: number; vy: number }
interface IDraw { fromId: string; side: Side; cursor: IPoint }

/** Live hero canvas: the studio's real NodeCard, draggable in selection frames,
 *  with no wires by default — pull from a port to connect two — plus idle drift
 *  and drifting ghost collaborator cursors. */
export function HeroCanvas() {
  const wrap = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [pos, setPos] = useState<Record<string, IPoint>>({});
  const [edges, setEdges] = useState<[string, string][]>([]);
  const [hover, setHover] = useState<string | null>(null);
  const [drawing, setDrawing] = useState<IDraw | null>(null);
  const [ready, setReady] = useState(false);
  const [, setTick] = useState(0);

  const posRef = useRef(pos); posRef.current = pos;
  const edgesRef = useRef(edges); edgesRef.current = edges;
  const drawingRef = useRef(drawing); drawingRef.current = drawing;
  const tRef = useRef(0);
  const rectRef = useRef<DOMRect | null>(null);
  const springs = useRef<Record<string, ISpring>>({});
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);

  const render = (id: string): IPoint => {
    const b = posRef.current[id];
    if (drag.current?.id === id) return b;
    const d = drift(IDX[id], tRef.current);
    return { x: b.x + d.x, y: b.y + d.y };
  };
  const nodeAt = (pt: IPoint, except: string): string | null => {
    for (const n of NODES) {
      if (n.id === except || !posRef.current[n.id]) continue;
      const p = render(n.id);
      if (pt.x >= p.x && pt.x <= p.x + W && pt.y >= p.y && pt.y <= p.y + HEIGHT[n.id]) return n.id;
    }
    return null;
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
        NODES.forEach((n) => { next[n.id] = { x: ANCHOR[n.id].x * (w - W), y: ANCHOR[n.id].y * (h - HEIGHT[n.id]) }; });
        return next;
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const id = requestAnimationFrame(() => setReady(true));
    return () => { ro.disconnect(); cancelAnimationFrame(id); };
  }, []);

  useEffect(() => {
    let raf = 0;
    const K = 0.18, D = 0.72;
    const loop = (now: number) => {
      tRef.current = now / 1000;
      if (Object.keys(posRef.current).length) {
        const sp = springs.current;
        edgesRef.current.forEach(([f, t], i) => {
          const a = render(f), b = render(t);
          const [s1, s2] = sidesFor(a, b);
          const p1 = port(a, s1, HEIGHT[f]), p2 = port(b, s2, HEIGHT[t]);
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
    rectRef.current = r;
    const p = render(id);
    drag.current = { id, dx: e.clientX - (r.left + p.x), dy: e.clientY - (r.top + p.y) };
    setPos((cur) => ({ ...cur, [id]: p }));
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current, r = rectRef.current;
    if (!d || !r) return;
    const x = Math.max(0, Math.min(e.clientX - r.left - d.dx, size.w - W));
    const y = Math.max(0, Math.min(e.clientY - r.top - d.dy, size.h - HEIGHT[d.id]));
    setPos((cur) => ({ ...cur, [d.id]: { x, y } }));
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => { drag.current = null; e.currentTarget.releasePointerCapture?.(e.pointerId); };

  const startDraw = (e: RPointerEvent<HTMLDivElement>, id: string, side: Side) => {
    e.stopPropagation(); e.preventDefault();
    const r = wrap.current!.getBoundingClientRect();
    rectRef.current = r;
    setDrawing({ fromId: id, side, cursor: { x: e.clientX - r.left, y: e.clientY - r.top } });
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const drawMove = (e: RPointerEvent<HTMLDivElement>) => {
    const r = rectRef.current;
    if (!drawingRef.current || !r) return;
    setDrawing((d) => (d ? { ...d, cursor: { x: e.clientX - r.left, y: e.clientY - r.top } } : d));
  };
  const drawUp = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drawingRef.current;
    if (d) {
      const target = nodeAt(d.cursor, d.fromId);
      if (target) setEdges((es) => (es.some(([f, t]) => f === d.fromId && t === target) ? es : [...es, [d.fromId, target]]));
    }
    setDrawing(null);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const ghostAt = (g: typeof GHOSTS[number]) => ({
    x: (0.5 + 0.34 * Math.sin(tRef.current * 0.45 + g.px)) * size.w,
    y: (0.5 + 0.3 * Math.cos(tRef.current * 0.4 + g.py)) * size.h,
  });

  return (
    <div ref={wrap} className="absolute inset-0">
      <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible transition-opacity duration-700" style={{ opacity: ready ? 1 : 0 }}>
        {ready && edges.map(([f, t], i) => {
          if (!pos[f] || !pos[t]) return null;
          const a = render(f), b = render(t);
          const [s1, s2] = sidesFor(a, b);
          const p1 = port(a, s1, HEIGHT[f]), p2 = port(b, s2, HEIGHT[t]);
          const s = springs.current[`${f}-${t}-${i}`];
          const gx = (p1.x + p2.x) / 2, gy = (p1.y + p2.y) / 2;
          const dpath = bezierPath(p1, p2, s ? s.x - gx : 0, s ? s.y - gy : 0);
          return (
            <g key={i}>
              <path d={dpath} fill="none" stroke="rgb(var(--edge) / 0.4)" strokeWidth={1.5} strokeLinecap="round" />
              <path d={dpath} fill="none" stroke="rgb(var(--accent))" strokeWidth={1.5} strokeLinecap="round" strokeDasharray="1.5 8" className="animate-flow" />
            </g>
          );
        })}
        {drawing && pos[drawing.fromId] && (() => {
          const p1 = port(render(drawing.fromId), drawing.side, HEIGHT[drawing.fromId]);
          const p2: IPort = { x: drawing.cursor.x, y: drawing.cursor.y, nx: -p1.nx, ny: -p1.ny };
          return <path d={bezierPath(p1, p2)} fill="none" stroke="rgb(var(--accent))" strokeWidth={1.5} strokeLinecap="round" strokeDasharray="3 5" />;
        })()}
      </svg>

      {NODES.map((n, i) => {
        if (!pos[n.id]) return null;
        const p = render(n.id);
        const h = HEIGHT[n.id];
        const on = hover === n.id || drawing?.fromId === n.id;
        const localPort: Record<Side, { x: number; y: number }> = {
          top: { x: W / 2, y: 0 }, right: { x: W, y: h / 2 }, bottom: { x: W / 2, y: h }, left: { x: 0, y: h / 2 },
        };
        return (
          <div
            key={n.id}
            className="animate-popIn absolute touch-none select-none"
            style={{ left: p.x, top: p.y, width: W, height: h, animationDelay: `${0.15 + i * 0.08}s` }}
            onPointerEnter={() => setHover(n.id)}
            onPointerLeave={() => setHover((hh) => (hh === n.id ? null : hh))}
            onPointerDown={(e) => onDown(e, n.id)}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <NodeCard node={n} selected={on} onPointerDown={() => {}} onDoubleClick={() => {}} />

            {on && SIDES.map((side) => (
              <div
                key={side}
                className="absolute z-10 h-3 w-3 -translate-x-1/2 -translate-y-1/2 cursor-crosshair rounded-full border-2 border-accent bg-card transition-transform hover:scale-125"
                style={{ left: localPort[side].x, top: localPort[side].y }}
                onPointerDown={(e) => startDraw(e, n.id, side)}
                onPointerMove={drawMove}
                onPointerUp={drawUp}
                onPointerCancel={drawUp}
              />
            ))}
          </div>
        );
      })}

      {ready && size.w > 0 && GHOSTS.map((g) => {
        const c = ghostAt(g);
        return (
          <div key={g.name} className="pointer-events-none absolute z-20 flex items-center gap-1" style={{ left: c.x, top: c.y }}>
            <svg width="16" height="16" viewBox="0 0 16 16" style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,.25))" }}>
              <path d="M1 1 L1 12 L4.5 8.5 L7 14 L9 13 L6.5 7.5 L11 7 Z" fill={g.color} stroke="#fff" strokeWidth="1" />
            </svg>
            <span className="rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ background: g.color }}>{g.name}</span>
          </div>
        );
      })}
    </div>
  );
}
