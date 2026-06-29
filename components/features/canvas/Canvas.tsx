"use client";

import {
  PointerEvent as RPointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  WheelEvent as RWheelEvent,
} from "react";
import { IPoint } from "@/interfaces/common.interface";
import { ISpring, IDrawingState, Side } from "@/interfaces/canvas.interface";
import { NodeType } from "@/interfaces/node.interface";
import { FO_PAD, GRID, NODE_W, styleFor, TYPE_KEYS } from "@/lib/constants";
import { autoSides, bezierPath, ekey, PORTS, SIDES } from "@/lib/geometry";
import { cn } from "@/lib/utils";
import { useNodeGeometry } from "@/hooks/useNodeGeometry";
import { useDiagramStore } from "@/store/diagramStore";
import { useViewStore } from "@/store/viewStore";
import { NodeCard } from "./NodeCard";
import { NodeIcon } from "./NodeIcon";

interface ICanvasProps {
  onDetailChange: (text: string, tag: string) => void;
  onExportPrompt: () => void;
}

export function Canvas({ onDetailChange, onExportPrompt }: ICanvasProps) {
  const { nodes, edges, pos, hOf, dir } = useNodeGeometry();
  const { view, detail, setView, setDir, setDetail } = useViewStore();
  const selected = useDiagramStore((s) => s.selected);
  const { setSelected, setOverride, clearOverrides, addManualNode, createNode, addEdge, removeEdge, updateNode, setHeights } =
    useDiagramStore();

  const [hover, setHover] = useState<string | null>(null);
  const [hoverEdge, setHoverEdge] = useState<number | null>(null);
  const [drawing, setDrawing] = useState<IDrawingState | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [, setTick] = useState(0);

  const wrapRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const springs = useRef<Record<string, ISpring>>({});
  const drawEnd = useRef<ISpring>({ x: 0, y: 0, vx: 0, vy: 0 });
  const pan = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const dragN = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const size = useRef({ w: 800, h: 640 });

  // refs mirrored for the rAF loop (always latest)
  const posRef = useRef(pos), edgesRef = useRef(edges), drawingRef = useRef(drawing), dirRef = useRef(dir);
  const hRef = useRef<Record<string, number>>({});
  posRef.current = pos;
  edgesRef.current = edges;
  drawingRef.current = drawing;
  dirRef.current = dir;
  hRef.current = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, hOf(n.id)])), [nodes, hOf]);

  const usedHandles = useMemo(() => {
    const set: Record<string, boolean> = {};
    edges.forEach((e) => {
      const a = pos[e.from], b = pos[e.to];
      if (!a || !b) return;
      const [s1, s2] = autoSides(a, b, hOf(e.from), hOf(e.to), dir);
      set[`${e.from}:${s1}`] = true;
      set[`${e.to}:${s2}`] = true;
    });
    return set;
  }, [edges, pos, hOf, dir]);

  // measure rendered card heights back into geometry
  useLayoutEffect(() => {
    const cur = useDiagramStore.getState().heights;
    let changed = false;
    const next = { ...cur };
    nodes.forEach((n) => {
      const el = nodeRefs.current[n.id];
      if (el) {
        const h = Math.round(el.offsetHeight);
        if (next[n.id] !== h) { next[n.id] = h; changed = true; }
      }
    });
    Object.keys(next).forEach((id) => {
      if (!nodes.find((n) => n.id === id)) { delete next[id]; changed = true; }
    });
    if (changed) setHeights(next);
  });

  // spring loop (bouncy connectors + edge wiggle)
  useEffect(() => {
    let raf = 0;
    const K = 0.16, D = 0.74, DK = 0.24, DD = 0.6;
    const loop = () => {
      const P = posRef.current, E = edgesRef.current, H = hRef.current, DR = dirRef.current, sp = springs.current;
      let energy = 0;
      E.forEach((e, i) => {
        const a = P[e.from], b = P[e.to];
        if (!a || !b) return;
        const [s1, s2] = autoSides(a, b, H[e.from] || 66, H[e.to] || 66, DR);
        const p1 = PORTS[s1](a, H[e.from] || 66), p2 = PORTS[s2](b, H[e.to] || 66);
        const gx = (p1.x + p2.x) / 2, gy = (p1.y + p2.y) / 2, k = ekey(e, i);
        let s = sp[k];
        if (!s) { s = { x: gx, y: gy, vx: 0, vy: 0 }; sp[k] = s; }
        s.vx = (s.vx + (gx - s.x) * K) * D;
        s.vy = (s.vy + (gy - s.y) * K) * D;
        s.x += s.vx; s.y += s.vy;
        energy += Math.abs(s.vx) + Math.abs(s.vy);
      });
      const dr = drawingRef.current;
      if (dr) {
        const de = drawEnd.current;
        de.vx = (de.vx + (dr.cursor.x - de.x) * DK) * DD;
        de.vy = (de.vy + (dr.cursor.y - de.y) * DK) * DD;
        de.x += de.vx; de.y += de.vy;
        energy += 1;
      }
      if (energy > 0.05 || dragN.current) setTick((t) => (t + 1) % 1e6);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const fit = useCallback(() => {
    if (!nodes.length) { setView({ z: 1, x: 0, y: 0 }); return; }
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    nodes.forEach((n) => {
      const p = pos[n.id];
      if (!p) return;
      a = Math.min(a, p.x); b = Math.min(b, p.y);
      c = Math.max(c, p.x + NODE_W); d = Math.max(d, p.y + hOf(n.id));
    });
    const pad = 90, cw = c - a + pad * 2, ch = d - b + pad * 2, { w, h } = size.current;
    const z = Math.min(w / cw, h / ch, 1.15);
    setView({ z, x: (w - (c + a) * z) / 2, y: (h - (d + b) * z) / 2 });
  }, [nodes, pos, hOf, setView]);

  useEffect(() => { const id = setTimeout(fit, 70); return () => clearTimeout(id); /* eslint-disable-next-line */ }, [nodes.length, dir]);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => { size.current = { w: el.clientWidth, h: el.clientHeight }; });
    ro.observe(el);
    size.current = { w: el.clientWidth, h: el.clientHeight };
    return () => ro.disconnect();
  }, []);

  const toWorld = (cx: number, cy: number): IPoint => {
    const r = wrapRef.current!.getBoundingClientRect();
    return { x: (cx - r.left - view.x) / view.z, y: (cy - r.top - view.y) / view.z };
  };
  const toScreen = (x: number, y: number) => ({ x: x * view.z + view.x, y: y * view.z + view.y });
  const hitNode = (w: IPoint) =>
    nodes.find((n) => {
      const p = pos[n.id];
      return w.x >= p.x && w.x <= p.x + NODE_W && w.y >= p.y && w.y <= p.y + hOf(n.id);
    });

  const onWheel = (e: RWheelEvent) => {
    e.preventDefault();
    const r = wrapRef.current!.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    setView((v) => {
      const z = Math.min(Math.max(v.z * (e.deltaY < 0 ? 1.1 : 0.9), 0.35), 2.2);
      return { z, x: mx - (mx - v.x) * (z / v.z), y: my - (my - v.y) * (z / v.z) };
    });
  };
  const onBgDown = (e: RPointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("[data-node]") || target.closest("[data-port]") || target.closest("[data-ui]")) return;
    setSelected(null); setEditing(null);
    pan.current = { sx: e.clientX, sy: e.clientY, ox: view.x, oy: view.y };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onNodeDown = (e: RPointerEvent<HTMLDivElement>, id: string) => {
    e.stopPropagation();
    setSelected(id);
    const w = toWorld(e.clientX, e.clientY), p = pos[id];
    dragN.current = { id, dx: w.x - p.x, dy: w.y - p.y };
    wrapRef.current?.setPointerCapture?.(e.pointerId);
  };
  const onPortDown = (e: RPointerEvent<SVGCircleElement>, id: string, side: Side) => {
    e.stopPropagation();
    const pt = PORTS[side](pos[id], hOf(id));
    drawEnd.current = { x: pt.x, y: pt.y, vx: 0, vy: 0 };
    setDrawing({ fromId: id, side, cursor: toWorld(e.clientX, e.clientY) });
    wrapRef.current?.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const w = toWorld(e.clientX, e.clientY);
    if (drawing) { setDrawing((d) => (d ? { ...d, cursor: w } : d)); return; }
    if (dragN.current) { const { id, dx, dy } = dragN.current; setOverride(id, { x: w.x - dx, y: w.y - dy }); return; }
    if (pan.current) { const { sx, sy, ox, oy } = pan.current; setView((v) => ({ ...v, x: ox + (e.clientX - sx), y: oy + (e.clientY - sy) })); }
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    if (drawing) {
      const w = toWorld(e.clientX, e.clientY), target = hitNode(w);
      if (target && target.id !== drawing.fromId) addEdge({ from: drawing.fromId, to: target.id, label: "" });
      else if (!target) { const id = addManualNode(w, drawing.fromId); setTimeout(() => setEditing(id), 0); }
      setDrawing(null);
    }
    dragN.current = null; pan.current = null;
  };

  const tidy = () => { clearOverrides(); springs.current = {}; setTimeout(fit, 60); };
  const flipDir = () => { setDir(dir === "LR" ? "TB" : "LR"); clearOverrides(); springs.current = {}; };
  const addShape = (type: NodeType) => {
    const r = wrapRef.current?.getBoundingClientRect();
    if (!r) return;
    const jx = (Math.random() - 0.5) * 120, jy = (Math.random() - 0.5) * 120;
    const id = createNode(type, toWorld(r.left + r.width / 2 + jx, r.top + r.height / 2 + jy));
    setTimeout(() => setEditing(id), 0);
  };
  const exportSVG = () => {
    const svg = wrapRef.current?.querySelector("svg");
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGElement;
    clone.setAttribute("style", "background:#F7F5EF");
    const url = URL.createObjectURL(new Blob([clone.outerHTML], { type: "image/svg+xml" }));
    const a = document.createElement("a");
    a.href = url; a.download = "architecture.svg"; a.click();
    URL.revokeObjectURL(url);
  };

  const drawPort = drawing ? PORTS[drawing.side](pos[drawing.fromId], hOf(drawing.fromId)) : null;
  const ghostOnNode = drawing ? hitNode(drawEnd.current) : null;
  const ghostSnap = drawing
    ? { x: Math.round((drawEnd.current.x - NODE_W / 2) / GRID) * GRID, y: Math.round((drawEnd.current.y - 33) / GRID) * GRID }
    : null;

  return (
    <div
      ref={wrapRef}
      className={cn("absolute inset-0 overflow-hidden bg-paper", drawing ? "cursor-crosshair" : "cursor-grab")}
      onWheel={onWheel}
      onPointerDown={onBgDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerLeave={onUp}
    >
      <svg width="100%" height="100%" className="block" style={{ touchAction: "none" }}>
        <defs>
          <pattern id="dots" width={GRID} height={GRID} patternUnits="userSpaceOnUse" patternTransform={`translate(${view.x} ${view.y}) scale(${view.z})`}>
            <circle cx="1" cy="1" r="1.1" fill="rgb(var(--dots))" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots)" />

        <g transform={`translate(${view.x} ${view.y}) scale(${view.z})`}>
          {edges.map((e, i) => {
            const a = pos[e.from], b = pos[e.to];
            if (!a || !b) return null;
            const ha = hOf(e.from), hb = hOf(e.to), [s1, s2] = autoSides(a, b, ha, hb, dir);
            const p1 = PORTS[s1](a, ha), p2 = PORTS[s2](b, hb);
            const gx = (p1.x + p2.x) / 2, gy = (p1.y + p2.y) / 2, s = springs.current[ekey(e, i)];
            const dx = s ? s.x - gx : 0, dy = s ? s.y - gy : 0;
            const hov = hoverEdge === i;
            const hot = hov || (!!selected && (e.from === selected || e.to === selected));
            const ang = Math.atan2(-p2.ny, -p2.nx), ah = 11;
            const d = bezierPath(p1, p2, dx, dy);
            const mx = gx + dx, my = gy + dy;
            return (
              <g key={i} opacity={hot ? 1 : selected ? 0.28 : 1}>
                <path d={d} fill="none" stroke={hov ? "rgb(var(--danger))" : hot ? "rgb(var(--accent))" : "rgb(var(--edge))"} strokeWidth={hot ? 4.4 : 3.4} strokeLinecap="round" strokeLinejoin="round" />
                {/* fat invisible hit area so the wire is easy to hover */}
                <path d={d} fill="none" stroke="transparent" strokeWidth={18} className="cursor-pointer" style={{ pointerEvents: "stroke" }}
                  onPointerEnter={() => setHoverEdge(i)} onPointerLeave={() => setHoverEdge((h) => (h === i ? null : h))} />
                <g transform={`translate(${p2.x} ${p2.y}) rotate(${(ang * 180) / Math.PI})`}>
                  <polygon points={`2,0 ${-ah},${-ah * 0.62} ${-ah},${ah * 0.62}`} fill={hot ? "rgb(var(--accent))" : "rgb(var(--edge))"} stroke={hot ? "rgb(var(--accent))" : "rgb(var(--edge))"} strokeWidth="2" strokeLinejoin="round" />
                </g>
                {e.label && !hov && (
                  <text x={(p1.x + p2.x) / 2 + dx} y={(p1.y + p2.y) / 2 + dy - 8} textAnchor="middle" fontSize="11" fontWeight="600" fontFamily="var(--font-mono)" fill="rgb(var(--muted))" stroke="rgb(var(--paper))" strokeWidth="3" paintOrder="stroke">
                    {e.label}
                  </text>
                )}
                {hov && (
                  <g transform={`translate(${mx} ${my})`} className="cursor-pointer"
                    onPointerEnter={() => setHoverEdge(i)}
                    onPointerDown={(ev) => { ev.stopPropagation(); removeEdge(e.from, e.to); setHoverEdge(null); }}>
                    <circle r="11" fill="rgb(var(--danger))" stroke="rgb(var(--paper))" strokeWidth="2.5" />
                    <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="700" fill="#fff">✕</text>
                  </g>
                )}
              </g>
            );
          })}

          {drawing && drawPort && (() => {
            const de = drawEnd.current;
            const target = ghostOnNode
              ? PORTS[autoSides(pos[drawing.fromId], pos[ghostOnNode.id], hOf(drawing.fromId), hOf(ghostOnNode.id), dir)[1]](pos[ghostOnNode.id], hOf(ghostOnNode.id))
              : { x: de.x, y: de.y, nx: -drawPort.nx, ny: -drawPort.ny };
            return (
              <g>
                <path d={bezierPath(drawPort, target)} fill="none" stroke="rgb(var(--accent))" strokeWidth="3.4" strokeLinecap="round" />
                {!ghostOnNode && ghostSnap && (
                  <g>
                    <rect x={ghostSnap.x} y={ghostSnap.y} width={NODE_W} height={66} rx="16" fill="rgb(var(--card) / 0.6)" stroke="rgb(var(--accent))" strokeWidth="2" strokeDasharray="6 5" />
                    <circle cx={target.x} cy={target.y} r="12" fill="rgb(var(--accent))" />
                    <text x={target.x} y={target.y + 4} textAnchor="middle" fontSize="14" fill="#fff" fontWeight="700">+</text>
                    <text x={target.x} y={target.y + 28} textAnchor="middle" fontSize="11" fill="rgb(var(--accent))" fontWeight="700" fontFamily="var(--font-mono)">Add</text>
                  </g>
                )}
              </g>
            );
          })()}

          {nodes.map((n) => {
            const p = pos[n.id], st = styleFor(n.type), sel = selected === n.id, hov = hover === n.id || sel, H = hOf(n.id);
            return (
              <g key={n.id} transform={`translate(${p.x} ${p.y})`} onPointerEnter={() => setHover(n.id)} onPointerLeave={() => setHover((h) => (h === n.id ? null : h))}>
                {SIDES.map((side) =>
                  usedHandles[`${n.id}:${side}`] ? (() => {
                    const lp = PORTS[side]({ x: 0, y: 0 }, H);
                    return <circle key={"h" + side} cx={lp.x} cy={lp.y} r="6" fill="rgb(var(--edge))" stroke="rgb(var(--paper))" strokeWidth="2" />;
                  })() : null
                )}
                <foreignObject x={-FO_PAD} y={-FO_PAD} width={NODE_W + FO_PAD * 2} height={H + FO_PAD * 2} style={{ overflow: "visible" }}>
                  <div style={{ padding: FO_PAD }}>
                    <NodeCard
                      ref={(el) => { nodeRefs.current[n.id] = el; }}
                      node={n}
                      selected={sel}
                      onPointerDown={(e) => onNodeDown(e, n.id)}
                      onDoubleClick={(e) => { e.stopPropagation(); setEditing(n.id); }}
                    />
                  </div>
                </foreignObject>
                {hov && !dragN.current && SIDES.map((side) => {
                  const lp = PORTS[side]({ x: 0, y: 0 }, H);
                  return (
                    <circle key={side} data-port cx={lp.x} cy={lp.y} r="6.5" fill="rgb(var(--card))" stroke={st.c} strokeWidth="2.5" className="cursor-crosshair transition-[r] hover:[r:8.5]" onPointerDown={(e) => onPortDown(e, n.id, side)} />
                  );
                })}
              </g>
            );
          })}
        </g>
      </svg>

      {/* inline rename */}
      {editing && pos[editing] && (() => {
        const sc = toScreen(pos[editing].x + 52, pos[editing].y + 14);
        const n = nodes.find((x) => x.id === editing);
        const commit = (val: string) => { updateNode(editing, { label: val || n?.label || "Node" }); setEditing(null); };
        return (
          <input
            data-ui
            autoFocus
            defaultValue={n?.unconfigured ? "" : n?.label}
            placeholder="Name this component"
            className="absolute rounded-[7px] border-[1.5px] border-accent bg-card px-[7px] py-[3px] font-display text-sm font-semibold text-ink outline-none shadow-[0_2px_10px_rgba(124,92,255,.2)]"
            style={{ left: sc.x, top: sc.y, width: 122 * view.z }}
            onBlur={(e) => commit(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit((e.target as HTMLInputElement).value);
              if (e.key === "Escape") setEditing(null);
            }}
          />
        );
      })()}

      {!nodes.length && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          <div className="mb-2 text-[38px] text-line-3">◇</div>
          <div className="font-semibold text-ink-soft">Your diagram renders here</div>
          <div className="mt-1 text-[13px] text-faint">Describe a system, or drag a node&apos;s port to add components by hand</div>
        </div>
      )}

      {/* shape palette — add any component type by hand */}
      <div data-ui className="absolute left-3 top-1/2 flex max-h-[78vh] -translate-y-1/2 flex-col gap-0.5 overflow-y-auto rounded-[13px] border border-line bg-card p-1.5 shadow-[0_4px_18px_rgba(60,50,20,.08)]">
        <div className="px-1 pb-1 pt-0.5 text-center font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint">Add</div>
        {TYPE_KEYS.map((t) => {
          const st = styleFor(t);
          return (
            <button
              key={t}
              title={`Add ${t}`}
              onClick={() => addShape(t)}
              className="flex h-8 w-8 items-center justify-center rounded-[9px] transition hover:scale-110"
              style={{ background: st.chip, color: st.c }}
            >
              <NodeIcon type={t} size={16} />
            </button>
          );
        })}
      </div>

      {/* bottom toolbar */}
      {!!nodes.length && (
        <div data-ui className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-[13px] border border-line bg-card p-[5px] shadow-[0_4px_18px_rgba(60,50,20,.08)]">
          <div className="flex gap-0.5">
            {(["Full", "High level"] as const).map((d) => (
              <button
                key={d}
                onClick={() => { setDetail(d); onDetailChange(d === "High level" ? "Collapse to only the high-level components, merging internal details." : "Expand back to the full detailed architecture.", d === "High level" ? "Switch to high-level view" : "Switch to full view"); }}
                className={cn("rounded-[9px] px-4 py-[7px] text-[13px] font-semibold", detail === d ? "bg-ink text-white" : "text-ink-soft hover:text-ink")}
              >
                {d}
              </button>
            ))}
          </div>
          <div className="mx-0.5 h-[22px] w-px bg-line" />
          <button title="Flip direction" onClick={flipDir} className="rounded-[9px] px-[11px] py-[7px] text-[13px] font-semibold text-ink-soft hover:text-ink">{dir === "LR" ? "↔" : "↕"}</button>
          <button title="Tidy up layout" onClick={tidy} className="rounded-[9px] px-[11px] py-[7px] text-[13px] font-semibold text-ink-soft hover:text-ink">✦ Tidy</button>
          <button title="Export SVG" onClick={exportSVG} className="rounded-[9px] px-[11px] py-[7px] text-[13px] font-semibold text-ink-soft hover:text-ink">↓ SVG</button>
          <button title="Export to Prompt" onClick={onExportPrompt} className="rounded-[9px] px-[11px] py-[7px] text-[13px] font-semibold text-ink-soft hover:text-ink">⤴ Prompt</button>
        </div>
      )}

      {/* zoom */}
      <div data-ui className="absolute bottom-4 right-3.5 flex flex-col gap-1 rounded-[11px] border border-line bg-card p-1 shadow-[0_4px_18px_rgba(60,50,20,.08)]">
        <button onClick={() => setView((v) => ({ ...v, z: Math.min(v.z * 1.15, 2.2) }))} className="h-[30px] w-[30px] rounded-[7px] text-base text-ink hover:bg-paper-2">+</button>
        <button onClick={fit} className="h-[30px] w-[30px] rounded-[7px] text-base text-ink hover:bg-paper-2">⤢</button>
        <button onClick={() => setView((v) => ({ ...v, z: Math.max(v.z * 0.87, 0.35) }))} className="h-[30px] w-[30px] rounded-[7px] text-base text-ink hover:bg-paper-2">−</button>
      </div>
    </div>
  );
}
