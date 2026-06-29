import { AgentMode } from "@/interfaces/agent.interface";
import { IDiagram } from "@/interfaces/diagram.interface";
import { extractHTML, extractJSON } from "@/lib/json";
import { diagramSchema, TDiagram } from "@/schemas/diagram.schema";
import { APP_PROMPT, BUILD_PROMPT, TALK_PROMPT } from "./prompts";

/** Compact view of the current diagram passed back to the agent as context. */
type Compact = { nodes: IDiagram["nodes"]; edges: IDiagram["edges"] } | "empty";

const compactOf = (d: IDiagram | null): Compact =>
  d ? { nodes: d.nodes, edges: d.edges } : "empty";

/** Single network entry point. All calls hit our own server route (key stays server-side). */
async function request(mode: AgentMode, system: string, content: string): Promise<string> {
  const res = await fetch("/api/agent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode, system, content }),
  });
  if (!res.ok) {
    let message = `agent request failed (${res.status})`;
    try {
      const e = (await res.json()) as { error?: string };
      if (e?.error) message = e.error;
    } catch {
      /* non-JSON error */
    }
    throw new Error(message);
  }
  const data = (await res.json()) as { text?: string };
  if (!data.text) throw new Error("empty agent response");
  return data.text;
}

class AgentService {
  /** Free-form question → plain-text answer. */
  async talk(userText: string, current: IDiagram | null): Promise<string> {
    return request("talk", TALK_PROMPT, `Current diagram: ${JSON.stringify(compactOf(current))}\n\nUser: ${userText}`);
  }

  /** Build/refine instruction → validated diagram. Retries once on a bad parse. */
  async build(userText: string, current: IDiagram | null, history: string[]): Promise<TDiagram> {
    const prompt =
      `Current diagram (JSON or "empty"):\n${JSON.stringify(compactOf(current))}\n\n` +
      `Earlier instructions:\n${history.map((h) => "- " + h).join("\n") || "(none)"}\n\n` +
      `New instruction: ${userText}\n\nReturn the full updated diagram as JSON.`;

    let lastErr: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const raw = await request("build", BUILD_PROMPT, prompt);
        const parsed = diagramSchema.parse(extractJSON(raw));
        const ids = new Set(parsed.nodes.map((n) => n.id));
        parsed.edges = parsed.edges.filter((e) => ids.has(e.from) && ids.has(e.to));
        return parsed;
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr ?? new Error("build failed");
  }

  /** Architecture → self-contained runnable HTML prototype. */
  async buildApp(diagram: IDiagram): Promise<string> {
    const content = `Architecture:\n${JSON.stringify({
      nodes: diagram.nodes,
      edges: diagram.edges,
      designMap: diagram.designMap,
    })}\n\nBuild the runnable prototype now.`;
    const html = extractHTML(await request("app", APP_PROMPT, content));
    if (html.length < 200) throw new Error("app output too short");
    return html;
  }
}

export const agentService = new AgentService();
