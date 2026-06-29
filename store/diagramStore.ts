import { create } from "zustand";
import { IPoint } from "@/interfaces/common.interface";
import { IDiagram } from "@/interfaces/diagram.interface";
import { IDiagramEdge, IDiagramNode, NodeType } from "@/interfaces/node.interface";
import { GRID } from "@/lib/constants";

interface IDiagramState {
  diagram: IDiagram | null;
  /** Manual position overrides keyed by node id (sticky across edits). */
  overrides: Record<string, IPoint>;
  /** DOM-measured node heights keyed by node id. */
  heights: Record<string, number>;
  selected: string | null;
  manualCounter: number;
  /** Id + title of the saved diagram currently loaded (null = unsaved/new). */
  currentId: string | null;
  title: string;
}

interface IDiagramActions {
  /** Replace the diagram from an agent result, preserving overrides for surviving ids. */
  applyAgentResult: (next: IDiagram) => void;
  /** Load a persisted diagram (replaces diagram + overrides; resets measured heights). */
  loadDiagram: (diagram: IDiagram, overrides: Record<string, IPoint>, id: string, title: string) => void;
  /** Track the saved-row identity after a save. */
  setSaved: (id: string, title: string) => void;
  /** Rename the current design (local; persisted on save / blur). */
  setTitle: (title: string) => void;
  /** Apply a collaborator's snapshot without disturbing local selection/identity. */
  applyRemote: (diagram: IDiagram, overrides: Record<string, IPoint>) => void;
  updateNode: (id: string, patch: Partial<IDiagramNode>) => void;
  deleteNode: (id: string) => void;
  addManualNode: (at: IPoint, fromId: string) => string;
  /** Add a standalone node of a chosen type at a position (manual palette). */
  createNode: (type: NodeType, at: IPoint) => string;
  addEdge: (edge: IDiagramEdge) => void;
  removeEdge: (from: string, to: string) => void;
  setOverride: (id: string, p: IPoint) => void;
  clearOverrides: () => void;
  setHeights: (h: Record<string, number>) => void;
  setSelected: (id: string | null) => void;
}

export const useDiagramStore = create<IDiagramState & IDiagramActions>((set) => ({
  diagram: null,
  overrides: {},
  heights: {},
  selected: null,
  manualCounter: 0,
  currentId: null,
  title: "Untitled",

  applyAgentResult: (next) =>
    set((s) => {
      const ids = new Set(next.nodes.map((n) => n.id));
      const overrides: Record<string, IPoint> = {};
      Object.keys(s.overrides).forEach((id) => {
        if (ids.has(id)) overrides[id] = s.overrides[id];
      });
      return { diagram: next, overrides, selected: null };
    }),

  loadDiagram: (diagram, overrides, id, title) =>
    set({ diagram, overrides, heights: {}, selected: null, currentId: id, title }),

  setSaved: (currentId, title) => set({ currentId, title }),

  setTitle: (title) => set({ title }),

  applyRemote: (diagram, overrides) => set({ diagram, overrides }),

  updateNode: (id, patch) =>
    set((s) =>
      s.diagram
        ? {
            diagram: {
              ...s.diagram,
              nodes: s.diagram.nodes.map((n) =>
                n.id === id ? { ...n, ...patch, unconfigured: false } : n
              ),
            },
          }
        : {}
    ),

  deleteNode: (id) =>
    set((s) => {
      if (!s.diagram) return {};
      const overrides = { ...s.overrides };
      delete overrides[id];
      return {
        selected: null,
        overrides,
        diagram: {
          ...s.diagram,
          nodes: s.diagram.nodes.filter((n) => n.id !== id),
          edges: s.diagram.edges.filter((e) => e.from !== id && e.to !== id),
        },
      };
    }),

  addManualNode: (at, fromId) => {
    const id = `n${Date.now().toString(36)}`;
    set((s) => {
      const node: IDiagramNode = {
        id,
        label: "New node",
        type: "service",
        desc: "",
        tags: [],
        tier: 99,
        unconfigured: true,
      };
      const snapped: IPoint = {
        x: Math.round((at.x - 94) / GRID) * GRID,
        y: Math.round((at.y - 33) / GRID) * GRID,
      };
      const base: IDiagram = s.diagram ?? { nodes: [], edges: [] };
      return {
        selected: id,
        overrides: { ...s.overrides, [id]: snapped },
        diagram: {
          ...base,
          nodes: [...base.nodes, node],
          edges: [...base.edges, { from: fromId, to: id, label: "" }],
        },
      };
    });
    return id;
  },

  createNode: (type, at) => {
    const id = `n${Date.now().toString(36)}`;
    set((s) => {
      const node: IDiagramNode = {
        id,
        label: type.charAt(0).toUpperCase() + type.slice(1),
        type,
        desc: "",
        tags: [],
        tier: 99,
        unconfigured: true,
      };
      const snapped: IPoint = {
        x: Math.round((at.x - 94) / GRID) * GRID,
        y: Math.round((at.y - 33) / GRID) * GRID,
      };
      const base: IDiagram = s.diagram ?? { nodes: [], edges: [] };
      return {
        selected: id,
        overrides: { ...s.overrides, [id]: snapped },
        diagram: { ...base, nodes: [...base.nodes, node], edges: base.edges },
      };
    });
    return id;
  },

  addEdge: (edge) =>
    set((s) =>
      s.diagram ? { diagram: { ...s.diagram, edges: [...s.diagram.edges, edge] } } : {}
    ),

  removeEdge: (from, to) =>
    set((s) =>
      s.diagram
        ? {
            diagram: {
              ...s.diagram,
              edges: s.diagram.edges.filter((e) => !(e.from === from && e.to === to)),
            },
          }
        : {}
    ),

  setOverride: (id, p) => set((s) => ({ overrides: { ...s.overrides, [id]: p } })),
  clearOverrides: () => set({ overrides: {} }),
  setHeights: (heights) => set({ heights }),
  setSelected: (selected) => set({ selected }),
}));
