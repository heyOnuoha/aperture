export interface IPoint {
  x: number;
  y: number;
}

export interface IViewport {
  z: number;
  x: number;
  y: number;
}

export type Direction = "LR" | "TB";

export type DetailLevel = "Full" | "High level";

export type CoverageView = "Maturity" | "Priority";
