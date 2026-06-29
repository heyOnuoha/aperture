import { describe, expect, it } from "vitest";
import { autoSides, bezierPath, ekey, estimateH, PORTS, SIDES } from "./geometry";
import { NODE_W } from "./constants";
import { IDiagramNode } from "@/interfaces/node.interface";

const node = (over: Partial<IDiagramNode> = {}): IDiagramNode => ({ id: "n", label: "Label", type: "service", ...over });

describe("PORTS", () => {
  it("places ports on the right edge with outward normals", () => {
    const p = { x: 0, y: 0 };
    expect(PORTS.top(p, 100)).toEqual({ x: NODE_W / 2, y: 0, nx: 0, ny: -1 });
    expect(PORTS.bottom(p, 100)).toEqual({ x: NODE_W / 2, y: 100, nx: 0, ny: 1 });
    expect(PORTS.left(p, 100)).toEqual({ x: 0, y: 50, nx: -1, ny: 0 });
    expect(PORTS.right(p, 100)).toEqual({ x: NODE_W, y: 50, nx: 1, ny: 0 });
  });

  it("exposes all four sides", () => {
    expect([...SIDES].sort()).toEqual(["bottom", "left", "right", "top"]);
  });
});

describe("autoSides", () => {
  it("connects right→left for a rightward LR flow", () => {
    expect(autoSides({ x: 0, y: 0 }, { x: 400, y: 0 }, 66, 66, "LR")).toEqual(["right", "left"]);
  });
  it("connects bottom→top for a vertical LR flow", () => {
    expect(autoSides({ x: 0, y: 0 }, { x: 0, y: 400 }, 66, 66, "LR")).toEqual(["bottom", "top"]);
  });
  it("biases to the vertical axis under TB", () => {
    expect(autoSides({ x: 0, y: 0 }, { x: 0, y: 400 }, 66, 66, "TB")).toEqual(["bottom", "top"]);
    expect(autoSides({ x: 0, y: 0 }, { x: 400, y: 0 }, 66, 66, "TB")).toEqual(["right", "left"]);
  });
});

describe("ekey", () => {
  it("encodes from>to#index", () => {
    expect(ekey({ from: "a", to: "b" }, 2)).toBe("a>b#2");
  });
});

describe("bezierPath", () => {
  it("pushes control points along the port normals by the clamped knee", () => {
    const path = bezierPath({ x: 0, y: 0, nx: 1, ny: 0 }, { x: 100, y: 0, nx: -1, ny: 0 });
    // dist 100 → k = clamp(50, 40, 180) = 50
    expect(path).toBe("M0,0 C50,0 50,0 100,0");
  });
  it("clamps the knee to [40,180]", () => {
    expect(bezierPath({ x: 0, y: 0, nx: 1, ny: 0 }, { x: 20, y: 0, nx: -1, ny: 0 })).toContain("C40,0");
    expect(bezierPath({ x: 0, y: 0, nx: 1, ny: 0 }, { x: 1000, y: 0, nx: -1, ny: 0 })).toContain("C180,0");
  });
  it("applies the wiggle displacement", () => {
    expect(bezierPath({ x: 0, y: 0, nx: 1, ny: 0 }, { x: 100, y: 0, nx: -1, ny: 0 }, 5, -3)).toBe("M0,0 C55,-3 55,-3 100,0");
  });
});

describe("estimateH", () => {
  it("never returns less than the floor", () => {
    expect(estimateH(node({ label: "x" }))).toBeGreaterThanOrEqual(64);
  });
  it("grows when a description is added", () => {
    const bare = estimateH(node({ desc: undefined }));
    const described = estimateH(node({ desc: "a fairly long description that wraps onto several lines of text" }));
    expect(described).toBeGreaterThan(bare);
  });
});
