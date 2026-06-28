export type NodeType =
  | "client"
  | "cdn"
  | "loadbalancer"
  | "gateway"
  | "auth"
  | "service"
  | "cache"
  | "queue"
  | "database"
  | "storage"
  | "analytics"
  | "external";

export interface IDiagramNode {
  id: string;
  label: string;
  type: NodeType;
  desc?: string;
  tags?: string[];
  tier?: number;
  unconfigured?: boolean;
}

export interface IDiagramEdge {
  from: string;
  to: string;
  label?: string;
}

/** Visual styling per node type (color, icon glyph, default sub-label). */
export interface ITypeStyle {
  c: string;
  chip: string;
  glyph: string;
  tag: string;
}
