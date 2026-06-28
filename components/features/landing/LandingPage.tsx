import { FC } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { HeroCanvas } from "./HeroCanvas";
import { MissionEmblem } from "./MissionEmblem";

const FEATURES: { glyph: string; title: string; body: string }[] = [
  { glyph: "✦", title: "Describe, don't draw", body: "Say what you're building in one sentence; the Design Agent lays out a clean, layered architecture." },
  { glyph: "◎", title: "Live design map", body: "Purpose, scale, data, reliability, observability, security — tracked as you go, so nothing is hand-waved." },
  { glyph: "⚡", title: "Build a real prototype", body: "Turn the diagram into a runnable, self-contained app with a simulated in-browser backend — instantly." },
  { glyph: "↗", title: "Export to Prompt", body: "Hand the whole system to any LLM as a precise, copy-paste prompt to keep building elsewhere." },
];

/** Airy, editorial landing in the spirit of avnac.design: a big serif headline,
 *  pill CTAs, and draggable node "stickers" floating in selection frames. */
export const LandingPage: FC = () => (
  <div className="min-h-screen bg-paper-2 text-ink">
    {/* nav */}
    <header className="relative z-20 flex items-center justify-between px-5 py-4 sm:px-8">
      <div className="flex items-center gap-2.5">
        <MissionEmblem size={32} />
        <span className="font-display text-[17px] font-bold tracking-tight">Aperture</span>
      </div>
      <nav className="flex items-center gap-2">
        <ThemeToggle />
        <Link href="/studio" className="hidden rounded-full px-4 py-2 text-[13px] font-semibold text-ink-soft hover:text-ink sm:block">
          Sign in
        </Link>
        <Link href="/studio" className="rounded-full bg-ink px-4 py-2 text-[13px] font-bold text-paper-2 hover:brightness-110">
          Open Studio
        </Link>
      </nav>
    </header>

    {/* hero — a live, draggable canvas behind the copy */}
    <section className="relative overflow-hidden px-5 sm:px-8">
      {/* dotted canvas grid (fades toward the headline for legibility) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(circle, rgb(var(--dots)) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          WebkitMaskImage: "radial-gradient(120% 85% at 50% 38%, transparent 26%, black 72%)",
          maskImage: "radial-gradient(120% 85% at 50% 38%, transparent 26%, black 72%)",
        }}
      />
      {/* soft lavender wash */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgb(var(--accent)/0.12),transparent_70%)]" />

      {/* the interactive node canvas sits behind the centered copy */}
      <HeroCanvas />

      <div className="relative z-10 mx-auto flex min-h-[80vh] max-w-3xl flex-col justify-center py-16 text-center">
        <p className="animate-rise mb-5 font-mono text-[11px] uppercase tracking-[0.3em] text-accent-ink" style={{ animationDelay: "0s" }}>
          Architecture, by conversation
        </p>
        <h1 className="animate-rise font-serif text-5xl font-semibold leading-[1.02] tracking-tight sm:text-7xl" style={{ animationDelay: ".08s" }}>
          Design systems,
          <br />
          <span className="italic text-accent-ink">just by describing them.</span>
        </h1>
        <p className="animate-rise mx-auto mt-7 max-w-xl text-[15px] leading-relaxed text-ink-soft sm:text-lg" style={{ animationDelay: ".16s" }}>
          Aperture is an AI studio for system design. Describe what you&apos;re building — it lays out
          a clean, layered diagram, tracks a live design map, and builds a runnable prototype.
        </p>

        <div className="animate-rise mt-9 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: ".24s" }}>
          <Link href="/studio" className="rounded-full bg-ink px-6 py-3 text-[14px] font-bold text-paper-2 hover:brightness-110">
            Open Studio
          </Link>
          <Link href="/studio" className="rounded-full border border-line-3 bg-card px-6 py-3 text-[14px] font-semibold text-ink hover:bg-surface">
            Start designing
          </Link>
          <Link href="/studio" className="rounded-full border border-line-3 bg-card px-6 py-3 text-[14px] font-semibold text-ink hover:bg-surface">
            Sign in
          </Link>
        </div>
        <p className="animate-rise mt-5 text-[12.5px] text-faint" style={{ animationDelay: ".32s" }}>
          No account needed — sign in only to save your work. Grab a node and drag it. →
        </p>
      </div>
    </section>

    {/* features */}
    <section id="how" className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
      <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">From sentence to system</h2>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
        Four steps, one conversation. Aperture does the layout, the rigor, and the build.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-2xl border border-line bg-surface p-6 transition hover:border-accent/50">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-xl text-accent-ink">
              {f.glyph}
            </div>
            <h3 className="font-display text-lg font-bold">{f.title}</h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-ink-soft">{f.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-14">
        <Link href="/studio" className="inline-block rounded-full bg-ink px-7 py-3.5 text-[15px] font-bold text-paper-2 hover:brightness-110">
          Open the studio →
        </Link>
      </div>
    </section>

    {/* footer */}
    <footer className="border-t border-line px-5 py-8 sm:px-8">
      <div className="flex items-center gap-2 text-muted">
        <MissionEmblem size={22} />
        <span className="font-display text-sm font-bold text-ink-soft">Aperture</span>
        <span className="ml-auto font-mono text-[11px] text-faint">Architecture, by conversation.</span>
      </div>
    </footer>
  </div>
);
