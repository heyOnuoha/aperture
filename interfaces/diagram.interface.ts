import { IDiagramEdge, IDiagramNode } from "./node.interface";

/** Design-map dimensions. Fields are optional: the agent may cover only some,
 *  and a truncated response can drop the tail. */
export interface IDesignMap {
  purpose?: string;
  scale?: string;
  data?: string;
  reliability?: string;
  observability?: string;
  security?: string;
}

export interface IDiagram {
  summary?: string;
  nodes: IDiagramNode[];
  edges: IDiagramEdge[];
  designMap?: IDesignMap;
  suggestions?: string[];
}

export type ChatRole = "user" | "agent" | "error";

export interface IChatMessage {
  role: ChatRole;
  text: string;
}
