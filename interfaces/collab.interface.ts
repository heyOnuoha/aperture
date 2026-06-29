/** A live collaborator's cursor in world (canvas) coordinates. */
export interface ICollabCursor {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
}

export interface ICollabSelf {
  id: string;
  name: string;
  color: string;
}
