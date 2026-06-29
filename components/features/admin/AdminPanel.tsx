"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/hooks/useUser";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { adminService } from "@/services/admin.service";

const GrantRow: FC<{ id: string; onGrant: (amount: number) => void; busy: boolean }> = ({ onGrant, busy }) => {
  const [amount, setAmount] = useState(20);
  return (
    <div className="flex items-center gap-1.5">
      {[20, 50].map((n) => (
        <button key={n} onClick={() => onGrant(n)} disabled={busy} className="rounded-lg border border-line-3 bg-card px-2 py-1 text-[12px] font-semibold text-ink hover:bg-paper-2 disabled:opacity-50">+{n}</button>
      ))}
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(Number(e.target.value))}
        className="w-16 rounded-lg border border-line-3 bg-card px-2 py-1 text-[12px] text-ink outline-none focus:border-accent"
      />
      <button onClick={() => onGrant(amount)} disabled={busy} className="rounded-lg bg-ink px-2.5 py-1 text-[12px] font-bold text-paper-2 hover:brightness-110 disabled:opacity-50">Add</button>
    </div>
  );
};

export const AdminPanel: FC = () => {
  const qc = useQueryClient();
  const { user, loading } = useUser();
  const admin = useIsAdmin();

  const users = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => adminService.listUsers(),
    enabled: !!admin.data,
  });

  const grant = useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) => adminService.addCredits(id, amount),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  if (loading || admin.isLoading) return <p className="text-[13px] text-muted">Loading…</p>;
  if (!user)
    return <p className="text-[14px] text-ink-soft"><Link href="/login" className="font-semibold text-accent-ink hover:underline">Sign in</Link> to continue.</p>;
  if (!admin.data)
    return <p className="text-[14px] text-ink-soft">You don&apos;t have admin access.</p>;

  return (
    <>
      <p className="mb-6 text-[14px] text-muted">{users.data?.length ?? 0} users · grant or remove AI credits.</p>
      {users.isLoading && <p className="text-[13px] text-muted">Loading users…</p>}
      {users.error && <p className="text-[13px] text-danger">{(users.error as Error).message}</p>}
      <ul className="flex flex-col gap-2">
        {users.data?.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3">
            <div className="min-w-0">
              <div className="truncate font-display text-[14px] font-semibold text-ink">
                {u.email} {u.isAdmin && <span className="ml-1 rounded bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] text-accent-ink">admin</span>}
              </div>
              <div className="font-mono text-[11px] text-faint">⚡ {u.credits} credits</div>
            </div>
            <GrantRow id={u.id} busy={grant.isPending} onGrant={(amount) => grant.mutate({ id: u.id, amount })} />
          </li>
        ))}
      </ul>
    </>
  );
};
