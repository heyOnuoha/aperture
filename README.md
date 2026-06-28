# Aperture

An AI-assisted architecture diagram studio. Describe a system in plain language and the
**Design Agent** lays out a clean, layered diagram, keeps a live six-dimension **design map**,
and can **build a runnable prototype** of the system (frontend + simulated in-browser backend)
that you preview in a sandboxed split view.

Built with **Next.js 14 (App Router) · TypeScript · Tailwind CSS · Zustand · React Query · Zod**.

## Quick start

```bash
npm install
cp .env.example .env.local      # then add your ANTHROPIC_API_KEY
npm run dev                     # http://localhost:3000
```

The Anthropic key is read **server-side only** in `app/api/agent/route.ts`; the browser never sees it.

```bash
npm run typecheck   # tsc --noEmit
npm run build       # production build
```

## What it does

- **Generate** an architecture from a sentence ("a real-time ride-sharing backend with surge pricing").
- **Refine** by chatting; the agent preserves stable node ids and only changes what's needed.
- **Talk** — questions ("walk me through the current system") return prose instead of a diagram.
- **Edit by hand** — drag a node's port to wire up or spawn a new component; the connectors use a
  port-normal cubic Bézier with a spring so they bounce and re-curve as you move nodes.
- **Inspect** — click a node to edit its label, type, description, tags and connections.
- **Lay out** — a layered graph algorithm (longest-path layering + barycenter crossing reduction +
  centered spine); toggle LR/TB and "Tidy" to reflow. Manual positions are sticky across edits.
- **Build app** — the agent emits a single self-contained HTML prototype, previewed live (Play).

## Project structure

```
app/                      Next.js App Router
  api/agent/route.ts      Server route — proxies Anthropic (key stays server-side)
  layout.tsx, page.tsx    Root layout (fonts, providers) + Studio page
  globals.css             Tailwind layers + scrollbar / reduced-motion
components/
  features/
    studio/               Studio (composition) + RightPanel switcher
    agent/                AgentPanel, ChatMessage, QuickStarts
    canvas/               Canvas (SVG + interaction) + NodeCard
    inspector/            NodeInspector
    coverage/             CoveragePanel
    preview/              AppPreview (sandboxed iframe split view)
  layouts/                StudioHeader
  ui/                     Button, Input/Textarea, SegmentedControl (Tailwind primitives)
interfaces/               ALL TypeScript interfaces (I-prefixed)
store/                    Zustand stores: diagram, view, studio
services/                 agent.service (network) + prompts
schemas/                  Zod validation (diagram.schema)
hooks/                    useAgent (orchestration), useNodeGeometry (derived layout)
lib/                      geometry, layout, json (tolerant parse/repair), constants, utils
providers/                QueryProvider
```

### How state is split (per the engineering standard)

- **Server/network** flows through the **service layer** (`services/agent.service.ts`) and is invoked
  via **React Query** mutations inside `hooks/useAgent.ts`.
- **Complex global client state** lives in **Zustand** (`/store`): the diagram + manual position
  overrides + measured heights (`diagramStore`), viewport/direction/detail (`viewStore`), and chat +
  prototype state (`studioStore`).
- **Local UI state** (hover, in-progress drag, inline rename) stays inside the `Canvas` component.
- **Validation**: every agent diagram is parsed through a **Zod** schema before it touches state.

## Two intentional deviations from the spec

1. **The canvas keeps its real-time logic in-component.** Pointer drag/pan/draw, the
   `requestAnimationFrame` spring loop, and DOM height measurement are inherently tied to the
   `Canvas` refs and run every frame, so abstracting them into generic hooks/services would add
   indirection without real separation. Pure, testable helpers (`lib/geometry`, `lib/layout`,
   `lib/json`) are extracted; the stateful glue stays where it's used.
2. **The spec's final line** — "Always use the packages/src/Me\* for components" — contradicts the
   rest of the document (plain PascalCase, standard Next.js tree, no `Me` prefix, no `packages/src`).
   This project follows the documented structure. If the `Me`-prefixed monorepo convention is the
   real intent, it's a mechanical rename.

## Notes & limits

- The generated prototype is **one self-contained HTML file with a simulated in-browser backend** —
  the right artifact for a runnable demo. A real multi-service deployment is out of scope for a
  single-file build.
- `lib/json.ts` tolerates fenced / preamble / **truncated** model output by balancing brackets, so a
  cut-off response still yields a usable partial diagram; `agent.service` also retries a build once.
- No `localStorage`/`sessionStorage` is used (per the standard); all state is in-memory.
