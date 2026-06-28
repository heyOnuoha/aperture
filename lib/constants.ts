import { CoverageView } from "@/interfaces/common.interface";
import { IDesignMap } from "@/interfaces/diagram.interface";
import { ITypeStyle, NodeType } from "@/interfaces/node.interface";

/** Fixed node width; height is measured from rendered content. */
export const NODE_W = 188;
export const GRID = 26;
/** foreignObject bleed so card shadows are not clipped. */
export const FO_PAD = 12;

export const TYPE_STYLES: Record<NodeType, ITypeStyle> = {
  client: { c: "#7c5cff", chip: "#ece8ff", glyph: "◴", tag: "external actor" },
  cdn: { c: "#5b8def", chip: "#e6efff", glyph: "☁", tag: "edge / cdn" },
  loadbalancer: { c: "#3f9d52", chip: "#e2f4e5", glyph: "⛗", tag: "load balancer" },
  gateway: { c: "#d6469b", chip: "#fce4f2", glyph: "⬡", tag: "gateway" },
  auth: { c: "#c79a17", chip: "#fbf3d6", glyph: "⚷", tag: "auth" },
  service: { c: "#7c5cff", chip: "#ece8ff", glyph: "◇", tag: "service" },
  cache: { c: "#e0575a", chip: "#fde6e6", glyph: "⚡", tag: "cache" },
  queue: { c: "#14a89a", chip: "#dcf5f1", glyph: "⇄", tag: "queue / stream" },
  database: { c: "#d98a1e", chip: "#fbeed4", glyph: "⛁", tag: "datastore" },
  storage: { c: "#3f9d52", chip: "#e2f4e5", glyph: "▤", tag: "object storage" },
  analytics: { c: "#2f9bc4", chip: "#dcf0f7", glyph: "◷", tag: "analytics" },
  external: { c: "#8a857a", chip: "#efece4", glyph: "↗", tag: "external" },
};

export const styleFor = (t: NodeType | string): ITypeStyle =>
  TYPE_STYLES[t as NodeType] ?? TYPE_STYLES.external;

export const TYPE_KEYS = Object.keys(TYPE_STYLES) as NodeType[];

export const TAG_PALETTE: [string, string][] = [
  ["#ece8ff", "#6a4ee0"],
  ["#fce4f2", "#c43c8e"],
  ["#fbeed4", "#a9791a"],
  ["#dcf5f1", "#0f8a7e"],
  ["#e6efff", "#3f6fcf"],
  ["#e2f4e5", "#2f7d40"],
];

export function tagStyle(t: string): { background: string; color: string } {
  let h = 0;
  for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const [background, color] = TAG_PALETTE[h % TAG_PALETTE.length];
  return { background, color };
}

export const MAP_KEYS: [keyof IDesignMap, string][] = [
  ["purpose", "Purpose"],
  ["scale", "Scale"],
  ["data", "Data"],
  ["reliability", "Reliability"],
  ["observability", "Observability"],
  ["security", "Security"],
];

export const COVERAGE: { key: keyof IDesignMap; label: string; icon: string }[] = [
  { key: "purpose", label: "Architecture", icon: "⚙" },
  { key: "scale", label: "Scale", icon: "↗" },
  { key: "data", label: "Data", icon: "▦" },
  { key: "reliability", label: "Failure Review", icon: "⚠" },
  { key: "observability", label: "Observability", icon: "◉" },
  { key: "security", label: "Security", icon: "🛡" },
];

export const QUICKSTARTS: string[] = [
  "Build me a starter architecture for a Bit.ly-like system.",
  "Add a frontend, API gateway, and API server.",
  "Walk me through the current system please.",
];

export const COVERAGE_VIEWS: CoverageView[] = ["Maturity", "Priority"];
