import { Direction, IPoint } from "@/interfaces/common.interface";
import { IPort, Side } from "@/interfaces/canvas.interface";
import { IDiagramEdge, IDiagramNode } from "@/interfaces/node.interface";
import { NODE_W } from "./constants";

/**
 * Port positions and their outward normals. The connector's control points are
 * pushed along these normals, so edges leave/enter perpendicular to the node
 * edge — the source of the "fluid pipe" look.
 */
export const PORTS: Record<Side, (p: IPoint, h: number) => IPort> = {
  top: (p) => ({ x: p.x + NODE_W / 2, y: p.y, nx: 0, ny: -1 }),
  bottom: (p, h) => ({ x: p.x + NODE_W / 2, y: p.y + h, nx: 0, ny: 1 }),
  left: (p, h) => ({ x: p.x, y: p.y + h / 2, nx: -1, ny: 0 }),
  right: (p, h) => ({ x: p.x + NODE_W, y: p.y + h / 2, nx: 1, ny: 0 }),
};

export const SIDES = Object.keys(PORTS) as Side[];

/** Choose the pair of sides to connect, biased toward the flow axis. */
export function autoSides(
  a: IPoint,
  b: IPoint,
  ha: number,
  hb: number,
  dir: Direction
): [Side, Side] {
  const dx = b.x + NODE_W / 2 - (a.x + NODE_W / 2);
  const dy = b.y + hb / 2 - (a.y + ha / 2);
  if (dir === "TB") {
    if (Math.abs(dy) >= Math.abs(dx) * 0.6) return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"];
    return dx >= 0 ? ["right", "left"] : ["left", "right"];
  }
  if (Math.abs(dx) >= Math.abs(dy) * 0.6) return dx >= 0 ? ["right", "left"] : ["left", "right"];
  return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"];
}

export const ekey = (e: IDiagramEdge, i: number): string => `${e.from}>${e.to}#${i}`;

/** Cubic Bézier path string with optional control-point displacement (wiggle). */
export function bezierPath(p1: IPort, p2: IPort, dx = 0, dy = 0): string {
  const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
  const k = Math.max(40, Math.min(dist * 0.5, 180));
  const c1x = p1.x + p1.nx * k + dx;
  const c1y = p1.y + p1.ny * k + dy;
  const c2x = p2.x + p2.nx * k + dx;
  const c2y = p2.y + p2.ny * k + dy;
  return `M${p1.x},${p1.y} C${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
}

/* ---- content → height estimate (fallback before DOM measurement) ---- */

function wrapN(text: string | undefined, cpl: number): number {
  if (!text) return 0;
  const words = text.split(/\s+/);
  let lines = 1;
  let len = 0;
  for (const w of words) {
    const add = (len ? 1 : 0) + w.length;
    if (len + add > cpl) {
      lines++;
      len = w.length;
    } else len += add;
  }
  return lines;
}

function packRows(tags: string[], width: number): number {
  let rows = 1;
  let x = 0;
  for (const t of tags) {
    const w = t.length * 6.2 + 18;
    if (x + w > width && x > 0) {
      rows++;
      x = w + 6;
    } else x += w + 6;
  }
  return rows;
}

export function estimateH(n: IDiagramNode): number {
  const t = Math.min(wrapN(n.label, 14), 2);
  const d = n.desc ? Math.min(wrapN(n.desc, 22), 3) : 0;
  const tg = n.tags?.length ? Math.min(packRows(n.tags, NODE_W - 28), 2) : n.unconfigured ? 1 : 0;
  let h = 14 + Math.max(t * 18, 32);
  if (d) h += 4 + d * 15;
  if (tg) h += 6 + tg * 22;
  return Math.max(64, Math.round(h + 14));
}
