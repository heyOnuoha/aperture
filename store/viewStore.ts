import { create } from "zustand";
import { DetailLevel, Direction, IViewport } from "@/interfaces/common.interface";

interface IViewState {
  view: IViewport;
  dir: Direction;
  detail: DetailLevel;
}

interface IViewActions {
  setView: (v: IViewport | ((prev: IViewport) => IViewport)) => void;
  setDir: (d: Direction) => void;
  setDetail: (d: DetailLevel) => void;
}

export const useViewStore = create<IViewState & IViewActions>((set) => ({
  view: { z: 1, x: 0, y: 0 },
  dir: "LR",
  detail: "Full",
  setView: (v) => set((s) => ({ view: typeof v === "function" ? v(s.view) : v })),
  setDir: (dir) => set({ dir }),
  setDetail: (detail) => set({ detail }),
}));
