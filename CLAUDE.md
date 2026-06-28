# Aperture — project context for Claude Code

An AI-assisted architecture diagram studio. You describe a system in plain language; a "Design
Agent" lays out a clean layered diagram, keeps a live six-dimension design map, and can build a
runnable HTML prototype of the system. This file is the source of truth for working in this repo.

## Stack
Next.js 14 (App Router) · TypeScript (strict) · Tailwind CSS · Zustand · React Query · Zod.
Node 18+. Package manager: npm.

## Commands
- `npm install`
- copy `.env.example` → `.env.local`, set `ANTHROPIC_API_KEY` (and optional `ANTHROPIC_MODEL`)
- `npm run dev` · `npm run typecheck` (tsc --noEmit) · `npm run build` · `npm run lint`

## Architecture (folder = responsibility)
- `app/` — App Router. `app/api/agent/route.ts` proxies Anthropic **server-side** (key never reaches the browser). `layout.tsx` wires fonts + QueryProvider; `page.tsx` renders `Studio`.
- `components/features/{studio,agent,canvas,inspector,coverage,preview}` — domain UI. `components/layouts` — header. `components/ui` — Tailwind primitives (Button, Input, SegmentedControl).
- `interfaces/` — ALL types, `I`-prefixed. No types declared in component files.
- `store/` — Zustand: `diagramStore` (diagram + sticky position overrides + measured heights), `viewStore` (viewport/direction/detail), `studioStore` (chat + prototype state).
- `services/` — `agent.service.ts` (all network) + `prompts.ts`. No `fetch` in components.
- `schemas/` — Zod. Every agent diagram is parsed through `diagramSchema` before it touches state.
- `hooks/` — `useAgent` (orchestration via React Query mutations), `useNodeGeometry` (derived layout).
- `lib/` — pure helpers: `geometry` (ports/Bézier/height estimate), `layout` (layered graph layout), `json` (tolerant parse + truncation repair), `constants`, `utils` (`cn`, `isQuestion`).
- `providers/` — `QueryProvider`.

## Conventions (keep these)
- PascalCase component files, named exports, one component per file, components < ~200 lines.
- Forms → `/forms`, modals → `/modals`, interfaces → `/interfaces`, stores → `/store` (singular).
- No API calls in components (use `/services`). Validate external data with Zod.
- No `localStorage`/`sessionStorage` — state is in-memory / server. (Theme + auth use cookies.)
- Keep `npm run typecheck` green before declaring a task done. No `any` without justification.
- Tailwind utilities for layout/spacing/type; inline `style` only for genuinely dynamic per-node
  colors (see `lib/constants.ts` TYPE_STYLES) and SVG attributes.

## Don't break the canvas
- The "fluid connector" is a cubic Bézier whose control points are pushed along each port's
  **normal** (`lib/geometry.ts` `PORTS` + `bezierPath`). The cartoon bounce is a spring loop in
  `Canvas.tsx` (`requestAnimationFrame`, stiffness/damping constants K/D and DK/DD). Edge midpoints
  lag their true position so wires wiggle when nodes move. Layout is a longest-path layered graph
  with barycenter crossing reduction (`lib/layout.ts`). Manual drags are sticky overrides that
  survive agent refinements; only "Tidy" / direction flip clears them.
- Real-time canvas logic (pointer drag/pan/draw, the rAF spring, DOM height measurement) lives in
  `Canvas.tsx` on purpose — it's tied to refs and runs per frame. Keep pure math in `lib/`.

## Roadmap
See `ROADMAP.md` for the active phased plan (theming, landing, Supabase auth, persistence,
profile, explore/share, export-to-prompt). Propose a short plan and wait for confirmation before
large changes. Make focused commits. Don't regress the typecheck or the connector physics.

## Working agreement
Before large changes, propose a short plan and wait for confirmation. Make focused commits. Don't
regress the typecheck or the connector physics.
