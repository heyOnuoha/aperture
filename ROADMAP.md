# Aperture — expansion roadmap

Active phased plan. Each phase is a focused unit with a review gate before the next.

**Rules held throughout:** types in `/interfaces`; network in `/services` (or server actions/`app/api`)
— no `fetch` in components; all external/stored data validated with **Zod**; **no localStorage**
(theme + auth ride cookies); `npm run typecheck` stays green; the connector spring + port-normal
Bézier (`Canvas.tsx`, `lib/geometry.ts`) are not touched.

**Routing:** studio moves to `/studio`; `/` becomes the landing page. The studio stays fully usable
**anonymously** — auth only gates saving.

## Phase 0 — Foundations  *(no credentials needed)*  ✅ done
- [x] `git init`; baseline commit; canvas controls fix as its own commit.
- [x] `CLAUDE.md` + this `ROADMAP.md`.
- [x] Theme system: `darkMode: "class"`, CSS-variable tokens for light + **purple-on-dark
  (Duolingo-ish)**, Tailwind colors remapped to `var(--…)`.
- [x] Migrate hardcoded hex (Tailwind config + literal SVG fills in `Canvas.tsx`, `StudioHeader`,
  `NodeCard`) to tokens. **Colors only — spring constants and `bezierPath`/`PORTS` untouched.**
- [x] Dark-mode switcher persisted via cookie (SSR reads it → no flash, no localStorage).

## Phase 1 — Landing + Export to Prompt  *(no credentials needed)*
- Apollo/NASA landing at `/`: deep-space gradient, layered SVG starfield + grain, mission-patch
  emblem (reworked from `ShutterMark`), feature sections, CTAs.
- `lib/exportPrompt.ts` (pure) → current diagram serialized to a copy-paste LLM prompt; button +
  copy modal in the studio.

## Phase 2 — Supabase + Auth  ✅ scaffold done — add keys to `.env.local` to activate
- `@supabase/ssr`: server + browser clients, `middleware.ts` session refresh, env vars
  (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
- Email + password login/signup (Google OAuth a later add). Auth optional; anonymous studio access
  preserved. Auth state in the header.

## Phase 3 — Persistence + Profile  ✅ done (set up via Supabase dashboard — see `supabase/SETUP.md`)
- `diagrams` table (owner, title, `data jsonb`, `is_public`, `share_id`, timestamps) + RLS + Zod
  schema for stored shape + `diagram.service`.
- Save / "My diagrams" list; load back into `diagramStore`.
- Profile page (username, generated emblem, the user's diagrams).

## Phase 4 — Explore, Share + Live collaboration  ✅ done (conflict model: last-write-wins)
- Public designs feed (explore); "make public" toggle.
- Read-only share links + embeddable view. (Likes/forks optional, kept simple.)
- **Live collaborative editing:** when a design is shared, others can join and edit
  it together in real time (Supabase Realtime — presence + broadcast/CRDT-style merge
  on the diagram store). The hero already previews this (ghost cursors). Decide on a
  conflict model (last-write-wins per node vs. CRDT) when we get here.
