import { z } from "zod";
import { diagramSchema } from "./diagram.schema";

const pointSchema = z.object({ x: z.number(), y: z.number() });

/** Validates the `data` jsonb of a stored diagram before it touches state. */
export const diagramDataSchema = z.object({
  diagram: diagramSchema,
  overrides: z.record(pointSchema).default({}),
});

export type TDiagramData = z.infer<typeof diagramDataSchema>;
