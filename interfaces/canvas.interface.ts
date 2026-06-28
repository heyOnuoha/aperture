import { IPoint } from "./common.interface";

export type Side = "top" | "bottom" | "left" | "right";

export interface IPort extends IPoint {
  /** outward normal of the port (the direction the connector leaves the node) */
  nx: number;
  ny: number;
}

/** Live spring state for one animated value (edge midpoint, draw endpoint). */
export interface ISpring {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface IDrawingState {
  fromId: string;
  side: Side;
  cursor: IPoint;
}
