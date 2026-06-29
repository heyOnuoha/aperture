"use client";

import { FC } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { authService } from "@/services/auth.service";
import { MyDiagrams } from "@/components/features/diagrams/MyDiagrams";

export const ProfileView: FC = () => {
  const router = useRouter();
  const { user, loading } = useUser();

  if (loading) return <p className="text-[13px] text-muted">Loading…</p>;

  if (!user) {
    return (
      <p className="text-[14px] text-ink-soft">
        <Link href="/login" className="font-semibold text-accent-ink hover:underline">Sign in</Link> to view your profile.
      </p>
    );
  }

  const signOut = async () => {
    await authService.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <>
      <div className="mb-10 flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-xl font-bold text-white">
          {(user.email ?? "?").charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="truncate font-display text-lg font-bold text-ink">{user.email}</div>
          <button onClick={signOut} className="text-[13px] font-semibold text-danger hover:underline">Sign out</button>
        </div>
      </div>

      <h2 className="mb-3 font-serif text-2xl font-semibold tracking-tight">My diagrams</h2>
      <MyDiagrams />
    </>
  );
};
