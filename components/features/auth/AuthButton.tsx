"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { useUser } from "@/hooks/useUser";
import { useIsAdmin } from "@/hooks/useIsAdmin";

/** Header auth control: a sign-in link when signed out, an avatar menu when in. */
export const AuthButton: FC = () => {
  const router = useRouter();
  const { user, loading } = useUser();
  const admin = useIsAdmin();
  const [open, setOpen] = useState(false);

  if (loading) return <span className="h-[30px] w-[30px] animate-blink rounded-full bg-line" />;

  if (!user) {
    return (
      <Link href="/login" className="rounded-[9px] border border-line bg-card px-3 py-[6px] text-[12.5px] font-semibold text-ink-soft hover:text-ink">
        Sign in
      </Link>
    );
  }

  const initial = (user.email ?? "?").charAt(0).toUpperCase();
  const signOut = async () => {
    await authService.signOut();
    setOpen(false);
    router.refresh();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-accent text-[13px] font-bold text-white"
        title={user.email ?? "Account"}
      >
        {initial}
      </button>
      {open && (
        <div className="absolute right-0 top-[36px] z-50 w-52 rounded-xl border border-line bg-card p-1.5 shadow-[0_8px_28px_rgba(40,30,80,.18)]">
          <div className="truncate px-2.5 py-1.5 font-mono text-[11px] text-faint">{user.email}</div>
          <Link href="/diagrams" onClick={() => setOpen(false)} className="block rounded-lg px-2.5 py-2 text-[13px] text-ink-soft hover:bg-paper-2">
            My diagrams
          </Link>
          <Link href="/profile" onClick={() => setOpen(false)} className="block rounded-lg px-2.5 py-2 text-[13px] text-ink-soft hover:bg-paper-2">
            Profile
          </Link>
          {admin.data && (
            <Link href="/admin" onClick={() => setOpen(false)} className="block rounded-lg px-2.5 py-2 text-[13px] font-semibold text-accent-ink hover:bg-paper-2">
              Admin
            </Link>
          )}
          <button onClick={signOut} className="block w-full rounded-lg px-2.5 py-2 text-left text-[13px] text-danger hover:bg-danger-soft">
            Sign out
          </button>
        </div>
      )}
    </div>
  );
};
