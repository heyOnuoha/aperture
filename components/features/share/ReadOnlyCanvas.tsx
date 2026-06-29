"use client";

import { FC, useMemo } from "react";
import { Direction, IPoint } from "@/interfaces/common.interface";
import { IDiagram } from "@/interfaces/diagram.interface";
import { FO_PAD, NODE_W } from "@/lib/constants";
import { autoSides, bezierPath, estimateH, PORTS } from "@/lib/geometry";
import { computeLayout } from "@/lib/layout";
import { NodeCard } from "@/components/features/canvas/NodeCard";

interface IReadOnlyCanvasProps {
  diagram: IDiagram;
  overrides?: Record<string, IPoint>;
  dir?: Direction;
  className?: string;
}

/** Static, non-interactive render of a stored diagram — for share + embed views.
 *  Reuses the studio's layout + Bézier geometry; auto-fits via the SVG viewBox. */
export const ReadOnlyCanvas: FC<IReadOnlyCanvasProps> = ({ diagram, overrides = {}, dir = "LR", className }) => {
  const { nodes, edges } = { nodes: diagram.nodes, edges: diagram.edges };

  const hMap = useMemo(() => {
    const m: Record<string, number> = {};
    nodes.forEach((n) => (m[n.id] = estimateH(n)));
    return m;
  }, [nodes]);

  const pos = useMemo(() => ({ ...computeLayout(nodes, edges, hMap, dir), ...overrides }), [nodes, edges, hMap, dir, overrides]);

  const box = useMemo(() => {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    nodes.forEach((n) => {
      const p = pos[n.id];
      if (!p) return;
      a = Math.min(a, p.x); b = Math.min(b, p.y);
      c = Math.max(c, p.x + NODE_W); d = Math.max(d, p.y + (hMap[n.id] || 66));
    });
    const pad = 60;
    if (!isFinite(a)) return { x: 0, y: 0, w: 400, h: 300 };
    return { x: a - pad, y: b - pad, w: c - a + pad * 2, h: d - b + pad * 2 };
  }, [nodes, pos, hMap]);

  return (
    <svg className={className} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} preserveAspectRatio="xMidYMid meet">
      {edges.map((e, i) => {
        const a = pos[e.from], b = pos[e.to];
        if (!a || !b) return null;
        const ha = hMap[e.from] || 66, hb = hMap[e.to] || 66;
        const [s1, s2] = autoSides(a, b, ha, hb, dir);
        const p1 = PORTS[s1](a, ha), p2 = PORTS[s2](b, hb);
        const ang = Math.atan2(-p2.ny, -p2.nx), ah = 11;
        return (
          <g key={i}>
            <path d={bezierPath(p1, p2)} fill="none" stroke="rgb(var(--edge))" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
            <g transform={`translate(${p2.x} ${p2.y}) rotate(${(ang * 180) / Math.PI})`}>
              <polygon points={`2,0 ${-ah},${-ah * 0.62} ${-ah},${ah * 0.62}`} fill="rgb(var(--edge))" />
            </g>
            {e.label && (
              <text x={(p1.x + p2.x) / 2} y={(p1.y + p2.y) / 2 - 8} textAnchor="middle" fontSize="11" fontWeight="600" fontFamily="var(--font-mono)" fill="rgb(var(--muted))" stroke="rgb(var(--paper))" strokeWidth="3" paintOrder="stroke">
                {e.label}
              </text>
            )}
          </g>
        );
      })}

      {nodes.map((n) => {
        const p = pos[n.id];
        if (!p) return null;
        const H = hMap[n.id] || 66;
        return (
          <foreignObject key={n.id} x={p.x - FO_PAD} y={p.y - FO_PAD} width={NODE_W + FO_PAD * 2} height={H + FO_PAD * 2} style={{ overflow: "visible" }}>
            <div style={{ padding: FO_PAD }}>
              <NodeCard node={n} selected={false} onPointerDown={() => {}} onDoubleClick={() => {}} />
            </div>
          </foreignObject>
        );
      })}
    </svg>
  );
};
