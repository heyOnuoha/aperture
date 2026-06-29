import { describe, expect, it } from "vitest";
import { diagramToPrompt } from "./exportPrompt";
import { IDiagram } from "@/interfaces/diagram.interface";

const diagram: IDiagram = {
  summary: "A URL shortener",
  nodes: [
    { id: "c", label: "Client", type: "client" },
    { id: "s", label: "Service", type: "service", desc: "core logic" },
    { id: "a", label: "Auth", type: "auth" },
    { id: "db", label: "Postgres", type: "database", desc: "primary store" },
  ],
  edges: [
    { from: "c", to: "s", label: "https" },
    { from: "s", to: "db" },
  ],
  designMap: { purpose: "shorten urls" },
};

describe("diagramToPrompt", () => {
  it("prompts for a system when empty", () => {
    expect(diagramToPrompt(null)).toMatch(/No system has been designed/);
    expect(diagramToPrompt({ nodes: [], edges: [] })).toMatch(/No system has been designed/);
  });

  it("emits a stack inferred from the node types", () => {
    const out = diagramToPrompt(diagram);
    expect(out).toContain("## Recommended stack");
    expect(out).toContain("Frontend:"); // client present
    expect(out).toContain("Database:"); // database present
    expect(out).toContain("Auth:"); // auth present
  });

  it("includes FE/BE/DB/auth build requirements", () => {
    const out = diagramToPrompt(diagram);
    expect(out).toContain("## Build requirements");
    expect(out).toContain("Authentication & authorization");
    expect(out).toContain("## Data model");
  });

  it("renders components and the data-flow surface", () => {
    const out = diagramToPrompt(diagram);
    expect(out).toContain("Postgres");
    expect(out).toContain("## Data flow");
    expect(out).toContain("Client → Service");
    expect(out).toContain("Purpose:");
  });
});
