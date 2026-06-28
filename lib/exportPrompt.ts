import { IDiagram } from "@/interfaces/diagram.interface";
import { MAP_KEYS } from "./constants";

/**
 * Serialize a diagram into a precise, copy-paste prompt another LLM can act on.
 * Pure and dependency-free so it's trivially testable.
 */
export function diagramToPrompt(d: IDiagram | null): string {
  if (!d || !d.nodes.length) {
    return "No system has been designed yet. Describe the system you want to build.";
  }

  const labelOf = (id: string) => d.nodes.find((n) => n.id === id)?.label ?? id;
  const out: string[] = [];

  out.push("You are a senior software architect and engineer. Build the system specified below.");
  out.push("");

  if (d.summary) {
    out.push("## Overview");
    out.push(d.summary.trim());
    out.push("");
  }

  out.push(`## Components (${d.nodes.length})`);
  d.nodes.forEach((n) => {
    const tags = n.tags?.length ? ` — tags: ${n.tags.join(", ")}` : "";
    const desc = n.desc ? `: ${n.desc}` : "";
    out.push(`- **${n.label}** [${n.type}]${desc}${tags}`);
  });
  out.push("");

  if (d.edges.length) {
    out.push("## Connections (data flow)");
    d.edges.forEach((e) => {
      const via = e.label ? ` — ${e.label}` : "";
      out.push(`- ${labelOf(e.from)} → ${labelOf(e.to)}${via}`);
    });
    out.push("");
  }

  const map = d.designMap;
  if (map && MAP_KEYS.some(([k]) => map[k])) {
    out.push("## Design considerations");
    MAP_KEYS.forEach(([k, label]) => {
      if (map[k]) out.push(`- **${label}:** ${map[k]}`);
    });
    out.push("");
  }

  out.push("## Task");
  out.push(
    "Implement this architecture. Respect each component's responsibility, the data flow between " +
      "them, and the design considerations above. Call out any assumptions you make."
  );

  return out.join("\n");
}
