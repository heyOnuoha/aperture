"use client";

import { FC, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/hooks/useUser";
import { authService } from "@/services/auth.service";
import { authorName, profileService } from "@/services/profile.service";
import { Avatar } from "@/components/ui/Avatar";
import { MyDiagrams } from "@/components/features/diagrams/MyDiagrams";

export const ProfileView: FC = () => {
  const router = useRouter();
  const { user, loading } = useUser();
  const mine = useQuery({ queryKey: ["my-profile"], queryFn: () => profileService.getMine(), enabled: !!user });

  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (mine.data) {
      setDisplayName(mine.data.displayName ?? "");
      setUsername(mine.data.username ?? "");
    }
  }, [mine.data]);

  if (loading) return <p className="text-[13px] text-muted">Loading…</p>;
  if (!user)
    return (
      <p className="text-[14px] text-ink-soft">
        <Link href="/login" className="font-semibold text-accent-ink hover:underline">Sign in</Link> to view your profile.
      </p>
    );

  const signOut = async () => {
    await authService.signOut();
    router.push("/");
    router.refresh();
  };

  const save = async () => {
    setBusy(true);
    setMsg(null);
    try {
      await profileService.setProfile(username, displayName);
      await mine.refetch();
      setMsg("Saved");
      setTimeout(() => setMsg(null), 1500);
    } catch (e) {
      setMsg(e instanceof Error ? (e.message.includes("duplicate") ? "That username is taken." : e.message) : "Couldn't save.");
    } finally {
      setBusy(false);
    }
  };

  const name = authorName(mine.data) === "Anonymous" ? user.email ?? "You" : authorName(mine.data);
  const field = "w-full rounded-[10px] border border-line-3 bg-card px-3 py-2.5 text-[14px] text-ink outline-none focus:border-accent";

  return (
    <>
      <div className="mb-8 flex items-center gap-4">
        <Avatar name={name} size={56} />
        <div className="min-w-0">
          <div className="truncate font-display text-lg font-bold text-ink">{name}</div>
          <div className="truncate font-mono text-[12px] text-faint">{user.email}</div>
          <button onClick={signOut} className="mt-0.5 text-[13px] font-semibold text-danger hover:underline">Sign out</button>
        </div>
      </div>

      <div className="mb-10 rounded-2xl border border-line bg-surface p-5">
        <div className="mb-3 font-display text-[14px] font-bold text-ink">Public profile</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-faint">Display name</span>
            <input className={field} value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Ada Lovelace" />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-faint">Username</span>
            <input className={field} value={username} onChange={(e) => setUsername(e.target.value.replace(/\s/g, ""))} placeholder="ada" />
          </label>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <button onClick={save} disabled={busy} className="rounded-full bg-ink px-5 py-2 text-[13px] font-bold text-paper-2 hover:brightness-110 disabled:opacity-50">
            {busy ? "Saving…" : "Save"}
          </button>
          {msg && <span className="text-[12.5px] text-ink-soft">{msg}</span>}
        </div>
      </div>

      <h2 className="mb-3 font-serif text-2xl font-semibold tracking-tight">My diagrams</h2>
      <MyDiagrams />
    </>
  );
};
