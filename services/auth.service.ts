import { IAuthResult, IAuthUser } from "@/interfaces/auth.interface";
import { createClient } from "@/lib/supabase/client";

const notConfigured = () =>
  new Error("Sign-in isn't configured yet. Add Supabase keys to .env.local.");

const toUser = (u: { id: string; email?: string | null } | null | undefined): IAuthUser | null =>
  u ? { id: u.id, email: u.email ?? null } : null;

/** All auth network calls go through here (no Supabase calls in components). */
class AuthService {
  async signIn(email: string, password: string): Promise<IAuthResult> {
    const supabase = createClient();
    if (!supabase) throw notConfigured();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return { user: toUser(data.user) };
  }

  async signUp(email: string, password: string): Promise<IAuthResult> {
    const supabase = createClient();
    if (!supabase) throw notConfigured();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return { user: toUser(data.user), needsConfirmation: !data.session };
  }

  async signOut(): Promise<void> {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signOut();
  }

  async getUser(): Promise<IAuthUser | null> {
    const supabase = createClient();
    if (!supabase) return null;
    const { data } = await supabase.auth.getUser();
    return toUser(data.user);
  }
}

export const authService = new AuthService();
