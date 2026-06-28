import { Direction, IPoint } from "@/interfaces/common.interface";
import { IDiagramEdge, IDiagramNode } from "@/interfaces/node.interface";
import { NODE_W } from "./constants";

type HeightMap = Record<string, number>;
type PosMap = Record<string, IPoint>;

/**
 * Layered graph layout:
 *   1. longest-path layering (flow runs cleanly in one direction)
 *   2. barycenter sweeps to reduce edge crossings
 *   3. center every layer on a shared midline so the spine sits centered
 * Direction "LR" lays layers left→right; "TB" lays them top→bottom.
 */
export function computeLayout(
  nodes: IDiagramNode[],
  edges: IDiagramEdge[],
  H: HeightMap,
  dir: Direction
): PosMap {
  if (!nodes?.length) return {};
  const ids = new Set(nodes.map((n) => n.id));
  const out: Record<string, string[]> = {};
  const inn: Record<string, string[]> = {};
  const indeg: Record<string, number> = {};
  nodes.forEach((n) => {
    out[n.id] = [];
    inn[n.id] = [];
    indeg[n.id] = 0;
  });
  (edges || []).forEach((e) => {
    if (ids.has(e.from) && ids.has(e.to) && e.from !== e.to) {
      out[e.from].push(e.to);
      inn[e.to].push(e.from);
      indeg[e.to]++;
    }
  });

  const layer: Record<string, number> = {};
  nodes.forEach((n) => (layer[n.id] = 0));
  const deg = { ...indeg };
  const q = nodes.filter((n) => deg[n.id] === 0).map((n) => n.id);
  const seen = new Set(q);
  let head = 0;
  while (head < q.length) {
    const u = q[head++];
    out[u].forEach((v) => {
      layer[v] = Math.max(layer[v], layer[u] + 1);
      if (--deg[v] === 0 && !seen.has(v)) {
        seen.add(v);
        q.push(v);
      }
    });
  }
  // resolve any cycles by relaxing along edges a bounded number of times
  for (let p = 0; p < nodes.length; p++) {
    (edges || []).forEach((e) => {
      if (ids.has(e.from) && ids.has(e.to)) layer[e.to] = Math.max(layer[e.to], layer[e.from] + 1);
    });
  }

  const groups: Record<number, string[]> = {};
  nodes.forEach((n) => {
    (groups[layer[n.id]] ||= []).push(n.id);
  });
  const lkeys = Object.keys(groups).map(Number).sort((a, b) => a - b);

  const idx: Record<string, number> = {};
  lkeys.forEach((lk) => groups[lk].forEach((id, i) => (idx[id] = i)));
  for (let s = 0; s < 6; s++) {
    const down = s % 2 === 0;
    const ord = down ? lkeys : [...lkeys].reverse();
    ord.forEach((lk) => {
      const arr = groups[lk];
      const bc = (id: string) => {
        const nb = down ? inn[id] : out[id];
        if (!nb.length) return idx[id];
        let t = 0;
        nb.forEach((m) => (t += idx[m]));
        return t / nb.length;
      };
      arr.sort((a, b) => bc(a) - bc(b));
      arr.forEach((id, i) => (idx[id] = i));
    });
  }

  const crossGap = 50;
  const offsets: number[] = [];
  let acc = 0;
  lkeys.forEach((lk, li) => {
    offsets[li] = acc;
    const arr = groups[lk];
    const main = dir === "TB" ? Math.max(...arr.map((id) => H[id] || 66)) : NODE_W;
    acc += main + (dir === "TB" ? 78 : 120);
  });

  const pos: PosMap = {};
  lkeys.forEach((lk, li) => {
    const arr = groups[lk];
    const sizes = arr.map((id) => (dir === "TB" ? NODE_W : H[id] || 66));
    const total = sizes.reduce((a, b) => a + b, 0) + (arr.length - 1) * crossGap;
    let c = -total / 2;
    arr.forEach((id, i) => {
      const center = c + sizes[i] / 2;
      if (dir === "TB") pos[id] = { x: center - NODE_W / 2, y: offsets[li] };
      else pos[id] = { x: offsets[li], y: center - (H[id] || 66) / 2 };
      c += sizes[i] + crossGap;
    });
  });

  let mnx = Infinity;
  let mny = Infinity;
  Object.values(pos).forEach((p) => {
    mnx = Math.min(mnx, p.x);
    mny = Math.min(mny, p.y);
  });
  Object.values(pos).forEach((p) => {
    p.x += 60 - mnx;
    p.y += 60 - mny;
  });
  return pos;
}
