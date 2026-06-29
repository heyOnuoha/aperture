"use client";

import { PointerEvent as RPointerEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { IPort, Side } from "@/interfaces/canvas.interface";
import { IPoint } from "@/interfaces/common.interface";
import { IDiagramNode } from "@/interfaces/node.interface";
import { bezierPath, estimateH } from "@/lib/geometry";
import { NODE_W } from "@/lib/constants";
import { NodeCard } from "@/components/features/canvas/NodeCard";

const W = NODE_W;

const NODES: IDiagramNode[] = [
  { id: "client", label: "Client", type: "client", desc: "Web & mobile users", tags: ["web"] },
  { id: "cdn", label: "Edge CDN", type: "cdn", desc: "Caches hot responses", tags: ["cdn"] },
  { id: "gateway", label: "API Gateway", type: "gateway", desc: "Routes & rate-limits traffic", tags: ["edge"] },
  { id: "queue", label: "Event Queue", type: "queue", desc: "Buffers async events", tags: ["kafka"] },
  { id: "db", label: "Postgres", type: "database", desc: "Primary relational store", tags: ["postgres"] },
  { id: "cache", label: "Redis", type: "cache", desc: "Hot-key cache for reads", tags: ["redis"] },
];
// nodes scattered closer-in around the centered hero text (left + right of it)
const ANCHOR: Record<string, IPoint> = {
  client: { x: 0.12, y: 0.1 }, cdn: { x: 0.05, y: 0.44 }, gateway: { x: 0.16, y: 0.78 },
  queue: { x: 0.84, y: 0.12 }, db: { x: 0.93, y: 0.48 }, cache: { x: 0.8, y: 0.8 },
};
const SIDE: Record<string, "L" | "R"> = Object.fromEntries(NODES.map((n) => [n.id, ANCHOR[n.id].x < 0.5 ? "L" : "R"]));
const LEFT = NODES.filter((n) => SIDE[n.id] === "L").map((n) => n.id);
const RIGHT = NODES.filter((n) => SIDE[n.id] === "R").map((n) => n.id);
const HEIGHT: Record<string, number> = Object.fromEntries(NODES.map((n) => [n.id, estimateH(n)]));

// Per-node idle float phase + amplitude for organic motion
const FLOAT: Record<string, { phase: number; ampX: number; ampY: number; speed: number }> = Object.fromEntries(
  NODES.map((n, i) => [n.id, { phase: i * 1.3, ampX: 3 + (i % 3) * 2, ampY: 4 + (i % 2) * 3, speed: 0.4 + (i % 4) * 0.12 }]),
);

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
const lerp = (a: IPoint, b: IPoint, t: number): IPoint => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const rng = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

type Actor = "A" | "B";
interface Step {
  actor: Actor;
  kind: "move" | "nudge" | "highlight" | "connect" | "disconnect" | "wait";
  dur: number;
  toId?: string; node?: string; delta?: IPoint;
  from?: string; to?: string; side?: Side; edge?: [string, string];
  t0?: number; c0?: IPoint; base?: IPoint;
}
const GHOST: Record<Actor, { name: string; color: string }> = {
  A: { name: "Ada", color: "#14a89a" },
  B: { name: "Lin", color: "#d6469b" },
};

interface TrailDot { x: number; y: number; born: number; color: string; }

/** Self-playing hero: two "collaborator" cursors (A works the left nodes, B the
 *  right) each move to a node, nudge it, highlight it, and draw a connector to a
 *  nearby node; old connectors get removed to keep it lively. Nodes stay framed
 *  around the centered hero text and float gently when idle. */
export function HeroCanvas() {
  const wrap = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);
  const [edges, setEdges] = useState<[string, string][]>([]);
  const [, setTick] = useState(0);

  const pos = useRef<Record<string, IPoint>>({});
  const basePos = useRef<Record<string, IPoint>>({}); // anchor positions without float offset
  const cur = useRef<Record<Actor, IPoint>>({ A: { x: 0, y: 0 }, B: { x: 0, y: 0 } });
  const draw = useRef<Record<Actor, { from: string; side: Side; cursor: IPoint } | null>>({ A: null, B: null });
  const hi = useRef<Record<Actor, string | null>>({ A: null, B: null });
  const agents = useRef<Record<Actor, { queue: Step[]; qi: number }>>({ A: { queue: [], qi: 0 }, B: { queue: [], qi: 0 } });
  const edgesRef = useRef<[string, string][]>([]);
  edgesRef.current = edges;
  const rectRef = useRef<DOMRect | null>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const trails = useRef<Record<Actor, TrailDot[]>>({ A: [], B: [] });
  const startTime = useRef(0);

  const center = (id: string): IPoint => ({ x: pos.current[id].x + W / 2, y: pos.current[id].y + HEIGHT[id] / 2 });
  const clampSide = (id: string, p: IPoint): IPoint => ({
    x: Math.max(0, Math.min(p.x, size.w - W)),
    y: Math.max(0, Math.min(p.y, size.h - HEIGHT[id])),
  });

  // user drag (coexists with the auto-demo; the script skips a node you're holding)
  const onDown = (e: RPointerEvent<HTMLDivElement>, id: string) => {
    e.preventDefault();
    const r = wrap.current!.getBoundingClientRect();
    rectRef.current = r;
    drag.current = { id, dx: e.clientX - (r.left + pos.current[id].x), dy: e.clientY - (r.top + pos.current[id].y) };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current, r = rectRef.current;
    if (!d || !r) return;
    basePos.current[d.id] = {
      x: Math.max(0, Math.min(e.clientX - r.left - d.dx, size.w - W)),
      y: Math.max(0, Math.min(e.clientY - r.top - d.dy, size.h - HEIGHT[d.id])),
    };
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => { drag.current = null; e.currentTarget.releasePointerCapture?.(e.pointerId); };

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight;
      setSize({ w, h });
      if (!Object.keys(basePos.current).length) {
        const jit = () => (Math.random() - 0.5) * 44; // organic scatter
        NODES.forEach((n) => {
          const p = {
            x: Math.max(0, Math.min(ANCHOR[n.id].x * (w - W) + jit(), w - W)),
            y: Math.max(0, Math.min(ANCHOR[n.id].y * (h - HEIGHT[n.id]) + jit(), h - HEIGHT[n.id])),
          };
          basePos.current[n.id] = p;
          pos.current[n.id] = { ...p };
        });
        cur.current = { A: { x: w * 0.18, y: h * 0.4 }, B: { x: w * 0.78, y: h * 0.55 } };
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const id = requestAnimationFrame(() => { setReady(true); startTime.current = performance.now(); });
    return () => { ro.disconnect(); cancelAnimationFrame(id); };
  }, []);

  const buildScript = (actor: Actor): Step[] => {
    const pool = actor === "A" ? LEFT : RIGHT;
    const X = pick(pool);
    const Y = NODES.map((n) => n.id)
      .filter((id) => id !== X && SIDE[id] === SIDE[X] && !edgesRef.current.some(([f, t]) => f === X && t === id))
      .map((id) => ({ id, d: Math.hypot(center(id).x - center(X).x, center(id).y - center(X).y) }))
      .sort((a, b) => a.d - b.d)[0]?.id;
    const steps: Step[] = [];
    // Disconnect more aggressively: cap at 3 edges so the canvas never gets messy
    if (edgesRef.current.length >= 3 && edgesRef.current[0]) {
      steps.push({ actor, kind: "disconnect", edge: edgesRef.current[0], dur: rng(650, 850) });
    }
    steps.push({ actor, kind: "move", toId: X, dur: rng(700, 1000) });
    steps.push({ actor, kind: "nudge", node: X, delta: { x: (Math.random() - 0.5) * 26, y: (Math.random() - 0.5) * 22 }, dur: rng(420, 560) });
    steps.push({ actor, kind: "highlight", node: X, dur: rng(420, 600) });
    if (Y) steps.push({ actor, kind: "connect", from: X, to: Y, side: sidesFor(center(X), center(Y))[0], dur: rng(750, 1000) });
    steps.push({ actor, kind: "wait", dur: rng(200, 450) });
    return steps;
  };

  useEffect(() => {
    if (!ready) return;
    let raf = 0;
    const step = (actor: Actor, now: number) => {
      const ag = agents.current[actor];
      if (ag.qi >= ag.queue.length) { ag.queue = buildScript(actor); ag.qi = 0; hi.current[actor] = null; }
      const s = ag.queue[ag.qi];
      if (!s) return;
      if (s.t0 == null) {
        s.t0 = now;
        s.c0 = { ...cur.current[actor] };
        if (s.kind === "nudge" && s.node) s.base = { ...basePos.current[s.node] };
        if (s.kind === "highlight" && s.node) hi.current[actor] = s.node;
      }
      const p = ease(Math.min((now - s.t0) / s.dur, 1));
      if (s.kind === "move" && s.toId) cur.current[actor] = lerp(s.c0!, center(s.toId), p);
      else if (s.kind === "nudge" && s.node && s.base && s.delta) {
        if (drag.current?.id !== s.node) basePos.current[s.node] = clampSide(s.node, { x: s.base.x + s.delta.x * p, y: s.base.y + s.delta.y * p });
        cur.current[actor] = center(s.node);
      } else if (s.kind === "connect" && s.from && s.to && s.side) {
        cur.current[actor] = lerp(s.c0!, center(s.to), p);
        draw.current[actor] = { from: s.from, side: s.side, cursor: cur.current[actor] };
      } else if (s.kind === "disconnect" && s.edge) {
        cur.current[actor] = lerp(s.c0!, lerp(center(s.edge[0]), center(s.edge[1]), 0.5), p);
      }
      if (now - s.t0 >= s.dur) {
        if (s.kind === "connect" && s.from && s.to) {
          const f = s.from, t = s.to;
          setEdges((es) => {
            if (es.some(([a, b]) => a === f && b === t)) return es;
            const next: [string, string][] = [...es, [f, t]];
            edgesRef.current = next; // sync ref immediately so buildScript sees it
            return next;
          });
          draw.current[actor] = null;
        } else if (s.kind === "disconnect" && s.edge) {
          const [f, t] = s.edge;
          setEdges((es) => {
            const next: [string, string][] = es.filter(([a, b]) => !(a === f && b === t));
            edgesRef.current = next; // sync ref immediately
            return next;
          });
        }
        ag.qi += 1;
      }
    };
    const tick = (now: number) => {
      // Idle float: apply gentle sinusoidal offset to each node (unless dragged)
      const t = (now - startTime.current) / 1000;
      NODES.forEach((n) => {
        if (drag.current?.id === n.id) { pos.current[n.id] = { ...basePos.current[n.id] }; return; }
        const f = FLOAT[n.id];
        pos.current[n.id] = {
          x: basePos.current[n.id].x + Math.sin(t * f.speed + f.phase) * f.ampX,
          y: basePos.current[n.id].y + Math.cos(t * f.speed * 0.8 + f.phase) * f.ampY,
        };
      });

      step("A", now);
      step("B", now);

      // Cursor trails
      (["A", "B"] as Actor[]).forEach((a) => {
        const c = cur.current[a];
        const trail = trails.current[a];
        trail.push({ x: c.x, y: c.y, born: now, color: GHOST[a].color });
        // keep last 12 dots, expire after 500ms
        while (trail.length > 12) trail.shift();
        while (trail.length && now - trail[0].born > 500) trail.shift();
      });

      setTick((n) => (n + 1) % 1e6);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const popDelay = (i: number) => `${0.3 + i * 0.12}s`;

  return (
    <div ref={wrap} className="absolute inset-0">
      {/* Cursor trails */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
        {ready && (["A", "B"] as Actor[]).flatMap((a) =>
          trails.current[a].map((d, i) => {
            const age = (performance.now() - d.born) / 500;
            const opacity = Math.max(0, (1 - age) * 0.35);
            const r = 2 + (1 - age) * 2;
            return <circle key={`${a}-${i}`} cx={d.x} cy={d.y} r={r} fill={d.color} opacity={opacity} />;
          })
        )}
      </svg>

      <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible transition-opacity duration-700" style={{ opacity: ready ? 1 : 0 }}>
        {ready && edges.map(([f, t], i) => {
          if (!pos.current[f] || !pos.current[t]) return null;
          const [s1, s2] = sidesFor(center(f), center(t));
          const p1 = port(pos.current[f], s1, HEIGHT[f]), p2 = port(pos.current[t], s2, HEIGHT[t]);
          const dpath = bezierPath(p1, p2);
          return (
            <g key={i}>
              <path d={dpath} fill="none" stroke="rgb(var(--edge) / 0.4)" strokeWidth={1.5} strokeLinecap="round" />
              <path d={dpath} fill="none" stroke="rgb(var(--accent))" strokeWidth={1.5} strokeLinecap="round" strokeDasharray="1.5 8" className="animate-flow" />
            </g>
          );
        })}
        {(["A", "B"] as Actor[]).map((actor) => {
          const d = draw.current[actor];
          if (!d || !pos.current[d.from]) return null;
          const p1 = port(pos.current[d.from], d.side, HEIGHT[d.from]);
          const p2: IPort = { x: d.cursor.x, y: d.cursor.y, nx: -p1.nx, ny: -p1.ny };
          return <path key={actor} d={bezierPath(p1, p2)} fill="none" stroke="rgb(var(--accent))" strokeWidth={1.5} strokeLinecap="round" strokeDasharray="3 5" />;
        })}
      </svg>

      {NODES.map((n, i) => {
        if (!pos.current[n.id]) return null;
        const p = pos.current[n.id];
        const on = hi.current.A === n.id || hi.current.B === n.id;
        return (
          <div
            key={n.id}
            className="animate-popIn absolute cursor-grab touch-none transition-[filter,box-shadow] duration-300 active:cursor-grabbing"
            style={{
              left: p.x,
              top: p.y,
              width: W,
              animationDelay: popDelay(i),
              filter: on ? "drop-shadow(0 0 16px rgb(var(--accent) / 0.5))" : "drop-shadow(0 2px 8px rgba(0,0,0,.06))",
              willChange: "transform, left, top",
            }}
            onPointerDown={(e) => onDown(e, n.id)}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <NodeCard node={n} selected={on} onPointerDown={() => {}} onDoubleClick={() => {}} />
          </div>
        );
      })}

      {ready && (["A", "B"] as Actor[]).map((a) => {
        const c = cur.current[a];
        const g = GHOST[a];
        return (
          <div key={a} className="pointer-events-none absolute z-20 flex items-center gap-1 transition-transform" style={{ left: c.x, top: c.y, willChange: "left, top" }}>
            <svg width="18" height="18" viewBox="0 0 16 16" style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,.35))" }}>
              <path d="M1 1 L1 12 L4.5 8.5 L7 14 L9 13 L6.5 7.5 L11 7 Z" fill={g.color} stroke="#fff" strokeWidth="1" />
            </svg>
            <span className="rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm" style={{ background: g.color }}>{g.name}</span>
          </div>
        );
      })}
    </div>
  );
}