import { z } from "zod";

export const nodeTypeSchema = z.enum([
  "client", "cdn", "loadbalancer", "gateway", "auth", "service",
  "cache", "queue", "database", "storage", "analytics", "external",
]);

export const diagramNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  type: nodeTypeSchema.catch("service"),
  desc: z.string().optional(),
  tags: z.array(z.string()).optional(),
  tier: z.number().optional(),
  unconfigured: z.boolean().optional(),
});

export const diagramEdgeSchema = z.object({
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
});

export const designMapSchema = z.object({
  purpose: z.string(),
  scale: z.string(),
  data: z.string(),
  reliability: z.string(),
  observability: z.string(),
  security: z.string(),
});

export const diagramSchema = z.object({
  summary: z.string().optional(),
  nodes: z.array(diagramNodeSchema).min(1),
  edges: z.array(diagramEdgeSchema).default([]),
  designMap: designMapSchema.partial().optional(),
  suggestions: z.array(z.string()).optional(),
});

export type TDiagram = z.infer<typeof diagramSchema>;
