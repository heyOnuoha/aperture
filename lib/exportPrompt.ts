import { IDiagram } from "@/interfaces/diagram.interface";
import { NodeType } from "@/interfaces/node.interface";
import { MAP_KEYS } from "./constants";

/** Short role label per node type, used in the components list. */
const ROLE: Record<NodeType, string> = {
  client: "Frontend client",
  cdn: "Edge / CDN",
  loadbalancer: "Load balancer",
  gateway: "API gateway",
  auth: "Auth service",
  service: "Backend service",
  cache: "Cache",
  queue: "Queue / event stream",
  database: "Datastore",
  storage: "Object storage",
  analytics: "Analytics",
  external: "External integration",
};

/** Concrete, opinionated stack recommendation inferred from the node types present. */
function recommendStack(types: Set<NodeType>): string[] {
  const s: string[] = ["- **Language:** TypeScript end to end."];
  if (types.has("client"))
    s.push("- **Frontend:** Next.js (App Router) + React + Tailwind CSS. Build real, navigable screens for every primary user flow.");
  if (types.has("gateway") || types.has("service") || types.has("loadbalancer") || types.has("auth"))
    s.push("- **Backend:** Next.js Route Handlers (or a standalone Node/Express service) exposing a REST/JSON API — one module per backend service node below.");
  if (types.has("database"))
    s.push("- **Database:** PostgreSQL with an ORM (Prisma or Drizzle). Ship an explicit schema, migrations, and seed data.");
  if (types.has("cache"))
    s.push("- **Cache:** Redis for hot reads — document the cache-key scheme and invalidation.");
  if (types.has("queue"))
    s.push("- **Async/messaging:** a durable queue/stream (Kafka, Redis Streams, or SQS) with a producer and a consumer worker.");
  if (types.has("auth"))
    s.push("- **Auth:** session/JWT authentication (Auth.js, Lucia, or Supabase Auth). Protect both the API and the UI; include sign-up and sign-in.");
  if (types.has("storage"))
    s.push("- **Object storage:** an S3-compatible bucket for blobs/large files, with signed-URL access.");
  if (types.has("cdn"))
    s.push("- **Edge/CDN:** cache static assets and hot read responses at the edge.");
  if (types.has("analytics"))
    s.push("- **Analytics:** an aggregation pipeline plus a dashboard view of the key metrics.");
  if (types.has("external"))
    s.push("- **External services:** integrate or stub the third-party systems marked external, behind a clean adapter.");
  return s;
}

/** Interpret each connection as a concrete implementation step. */
function flowGuidance(types: Set<NodeType>): string[] {
  const g: string[] = [];
  if (types.has("gateway") || types.has("service")) g.push("gateway/service → service edges are HTTP API calls (define the route, method, and payload).");
  if (types.has("database")) g.push("service → datastore edges are persistence operations (define the query/mutation and the table touched).");
  if (types.has("cache")) g.push("service → cache edges are cache reads/writes (read-through or write-through).");
  if (types.has("queue")) g.push("service → queue edges publish events; queue → service edges are consumers/workers.");
  if (types.has("auth")) g.push("any → auth edges verify a session/token before proceeding.");
  return g;
}

/**
 * Serialize a diagram into a build-ready prompt: an LLM should be able to stand
 * up a working app (frontend + backend + database + auth) from it. Pure.
 */
export function diagramToPrompt(d: IDiagram | null): string {
  if (!d || !d.nodes.length) {
    return "No system has been designed yet. Describe the system you want to build.";
  }

  const labelOf = (id: string) => d.nodes.find((n) => n.id === id)?.label ?? id;
  const types = new Set<NodeType>(d.nodes.map((n) => n.type));
  const datastores = d.nodes.filter((n) => n.type === "database" || n.type === "storage");
  const hasAuth = types.has("auth");
  const out: string[] = [];

  out.push("You are a senior full-stack engineer. Build a working application that implements the architecture below — not a description of it. Make concrete technology choices and implement frontend, backend, data layer, and auth.");
  out.push("");

  if (d.summary) {
    out.push("## Overview");
    out.push(d.summary.trim());
    out.push("");
  }

  out.push("## Recommended stack");
  out.push("Use this stack unless you have a clear reason to substitute (state it if you do):");
  out.push(...recommendStack(types));
  out.push("");

  out.push(`## Components (${d.nodes.length}) — implement each`);
  d.nodes.forEach((n) => {
    const tags = n.tags?.length ? ` _(tags: ${n.tags.join(", ")})_` : "";
    const desc = n.desc ? ` — ${n.desc}` : "";
    out.push(`- **${n.label}** · ${ROLE[n.type]} (${n.type})${desc}${tags}`);
  });
  out.push("");

  if (d.edges.length) {
    out.push("## Data flow → API & integration surface");
    out.push("Implement every connection. Treat each as a concrete call, query, or message:");
    d.edges.forEach((e) => {
      const via = e.label ? ` — ${e.label}` : "";
      out.push(`- ${labelOf(e.from)} → ${labelOf(e.to)}${via}`);
    });
    const guide = flowGuidance(types);
    if (guide.length) {
      out.push("");
      out.push("Mapping rules:");
      guide.forEach((x) => out.push(`- ${x}`));
    }
    out.push("");
  }

  if (datastores.length) {
    out.push("## Data model");
    out.push("Design and include an explicit schema (tables/collections, keys, indexes, relationships) for each datastore:");
    datastores.forEach((n) => out.push(`- **${n.label}**${n.desc ? ` — ${n.desc}` : ""}: derive entities from the services that connect to it.`));
    out.push("");
  }

  const map = d.designMap;
  if (map && MAP_KEYS.some(([k]) => map[k])) {
    out.push("## Design considerations (honor these)");
    MAP_KEYS.forEach(([k, label]) => {
      if (map[k]) out.push(`- **${label}:** ${map[k]}`);
    });
    out.push("");
  }

  out.push("## Build requirements");
  const reqs: string[] = [
    "A working **frontend** with real, navigable screens for the primary user flows.",
    "A working **backend** API implementing every service node as its own module/endpoint group.",
    datastores.length
      ? "A **database** with an explicit schema, migrations, and realistic seed data."
      : "A persistence layer appropriate to the system, with seed data.",
    hasAuth
      ? "**Authentication & authorization** end to end (sign-up, sign-in, protected routes/endpoints)."
      : "Basic user identity/session handling (stub if no auth component is shown).",
    "Wire the **data flow** above: every edge implemented as an API call, DB query, cache op, or queue message.",
    "Caching, async workers, and external integrations where the diagram indicates them.",
    "Make it **runnable**: include setup, environment variables, run instructions, and seed data.",
  ];
  reqs.forEach((r, i) => out.push(`${i + 1}. ${r}`));
  out.push("");
  out.push("State any assumptions you make. Prefer a small, coherent, runnable app over breadth.");

  return out.join("\n");
}
