import { IPoint } from "./common.interface";
import { IDiagram } from "./diagram.interface";

/** Payload stored in diagrams.data — the diagram plus sticky manual positions. */
export interface IDiagramData {
  diagram: IDiagram;
  overrides: Record<string, IPoint>;
}

/** A persisted diagram row (camelCased from the DB). */
export interface IDiagramRecord {
  id: string;
  owner: string;
  title: string;
  data: IDiagramData;
  isPublic: boolean;
  isPublished: boolean;
  shareId: string;
  createdAt: string;
  updatedAt: string;
}

/** Lightweight list item (no heavy `data`). */
export interface IDiagramListItem {
  id: string;
  title: string;
  isPublic: boolean;
  isPublished: boolean;
  shareId: string;
  updatedAt: string;
}

export interface IProfile {
  id: string;
  username: string | null;
  displayName: string | null;
}
