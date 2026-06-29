"use client";

import { FC, FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthMode } from "@/interfaces/auth.interface";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { authService } from "@/services/auth.service";
import { MissionEmblem } from "@/components/features/landing/MissionEmblem";

/** Email + password sign-in / sign-up. Auth is optional — the studio works
 *  anonymously; this only gates saving. */
export const AuthForm: FC = () => {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const configured = isSupabaseConfigured();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        const res = await authService.signUp(email, password);
        if (res.needsConfirmation) {
          setNotice("Check your email to confirm your account, then sign in.");
          setMode("signin");
          return;
        }
      } else {
        await authService.signIn(email, password);
      }
      router.push("/studio");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const field = "w-full rounded-[10px] border border-line-3 bg-card px-3 py-2.5 text-[14px] text-ink outline-none focus:border-accent";

  return (
    <div className="w-full max-w-sm">
      <div className="mb-6 flex flex-col items-center text-center">
        <MissionEmblem size={44} />
        <h1 className="mt-3 font-serif text-2xl font-semibold">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-1 text-[13px] text-muted">Sign in only to save and share your designs.</p>
      </div>

      {!configured && (
        <div className="mb-4 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[12.5px] leading-snug text-ink-soft">
          Auth isn&apos;t configured yet. Add <span className="font-mono">NEXT_PUBLIC_SUPABASE_URL</span> and{" "}
          <span className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</span> to <span className="font-mono">.env.local</span>.
        </div>
      )}

      <form onSubmit={submit} className="flex flex-col gap-3">
        <input className={field} type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <input className={field} type="password" required minLength={6} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signin" ? "current-password" : "new-password"} />

        {error && <p className="text-[12.5px] text-danger">{error}</p>}
        {notice && <p className="text-[12.5px] text-accent-ink">{notice}</p>}

        <button type="submit" disabled={busy || !configured} className="mt-1 rounded-full bg-ink py-3 text-[14px] font-bold text-paper-2 hover:brightness-110 disabled:opacity-50">
          {busy ? "…" : mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>

      <button
        onClick={() => { setMode((m) => (m === "signin" ? "signup" : "signin")); setError(null); setNotice(null); }}
        className="mt-4 w-full text-center text-[13px] text-muted hover:text-ink"
      >
        {mode === "signin" ? "New here? Create an account" : "Already have an account? Sign in"}
      </button>

      <div className="mt-6 text-center">
        <Link href="/studio" className="text-[13px] font-semibold text-accent-ink hover:underline">
          Continue without an account →
        </Link>
      </div>
    </div>
  );
};
