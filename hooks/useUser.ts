"use client";

import { useEffect, useState } from "react";
import { IAuthUser } from "@/interfaces/auth.interface";
import { createClient } from "@/lib/supabase/client";

interface IUserState {
  user: IAuthUser | null;
  loading: boolean;
}

/** Current auth user with live updates via Supabase's auth state listener.
 *  When Supabase isn't configured, resolves to a signed-out, non-loading state. */
export function useUser(): IUserState {
  const [state, setState] = useState<IUserState>({ user: null, loading: true });

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setState({ user: null, loading: false });
      return;
    }
    let active = true;

    supabase.auth.getUser().then(({ data }) => {
      if (active) setState({ user: data.user ? { id: data.user.id, email: data.user.email ?? null } : null, loading: false });
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ user: session?.user ? { id: session.user.id, email: session.user.email ?? null } : null, loading: false });
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return state;
}
