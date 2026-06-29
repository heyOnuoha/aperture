import { describe, expect, it } from "vitest";
import { computeLayout } from "./layout";
import { IDiagramEdge, IDiagramNode } from "@/interfaces/node.interface";

const n = (id: string): IDiagramNode => ({ id, label: id, type: "service" });
const heights = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, 66]));

describe("computeLayout", () => {
  it("returns nothing for an empty graph", () => {
    expect(computeLayout([], [], {}, "LR")).toEqual({});
  });

  it("orders a chain left→right under LR", () => {
    const nodes = ["a", "b", "c"].map(n);
    const edges: IDiagramEdge[] = [{ from: "a", to: "b" }, { from: "b", to: "c" }];
    const pos = computeLayout(nodes, edges, heights(["a", "b", "c"]), "LR");
    expect(pos.a.x).toBeLessThan(pos.b.x);
    expect(pos.b.x).toBeLessThan(pos.c.x);
  });

  it("normalizes the top-left origin to (60,60)", () => {
    const nodes = ["a", "b"].map(n);
    const pos = computeLayout(nodes, [{ from: "a", to: "b" }], heights(["a", "b"]), "LR");
    const xs = Object.values(pos).map((p) => p.x);
    const ys = Object.values(pos).map((p) => p.y);
    expect(Math.min(...xs)).toBe(60);
    expect(Math.min(...ys)).toBe(60);
  });

  it("is deterministic", () => {
    const nodes = ["a", "b", "c"].map(n);
    const edges: IDiagramEdge[] = [{ from: "a", to: "b" }, { from: "a", to: "c" }];
    const h = heights(["a", "b", "c"]);
    expect(computeLayout(nodes, edges, h, "LR")).toEqual(computeLayout(nodes, edges, h, "LR"));
  });

  it("terminates and places every node when there is a cycle", () => {
    const nodes = ["a", "b"].map(n);
    const pos = computeLayout(nodes, [{ from: "a", to: "b" }, { from: "b", to: "a" }], heights(["a", "b"]), "LR");
    expect(Number.isFinite(pos.a.x)).toBe(true);
    expect(Number.isFinite(pos.b.y)).toBe(true);
  });

  it("ignores edges to unknown nodes", () => {
    const pos = computeLayout([n("a")], [{ from: "a", to: "ghost" }], heights(["a"]), "LR");
    expect(pos.a).toEqual({ x: 60, y: 60 });
  });
});
