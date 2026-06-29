import { IProfile } from "@/interfaces/persistence.interface";
import { createClient } from "@/lib/supabase/client";

interface IAuthorRow { id: string; username: string | null; display_name: string | null }

/** Public author identity + the signed-in user's own profile editing. */
class ProfileService {
  /** The signed-in user's own profile (null when signed out / unconfigured). */
  async getMine(): Promise<IProfile | null> {
    const supabase = createClient();
    if (!supabase) return null;
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return null;
    const { data } = await supabase.from("profiles").select("username, display_name").eq("id", auth.user.id).maybeSingle();
    return { id: auth.user.id, username: data?.username ?? null, displayName: data?.display_name ?? null };
  }

  /** Update only the caller's name fields (via the safe RPC). */
  async setProfile(username: string, displayName: string): Promise<void> {
    const supabase = createClient();
    if (!supabase) throw new Error("Not configured.");
    const { error } = await supabase.rpc("set_profile", { p_username: username, p_display_name: displayName });
    if (error) throw error;
  }

  /** Public author identity for a set of owner ids (username + display name only). */
  async getAuthors(ids: string[]): Promise<Record<string, IProfile>> {
    const supabase = createClient();
    if (!supabase || !ids.length) return {};
    const { data, error } = await supabase.rpc("public_authors", { ids });
    if (error) return {};
    const map: Record<string, IProfile> = {};
    ((data ?? []) as IAuthorRow[]).forEach((r) => {
      map[r.id] = { id: r.id, username: r.username, displayName: r.display_name };
    });
    return map;
  }
}

export const profileService = new ProfileService();

/** Display name for an author (falls back gracefully). */
export const authorName = (a?: IProfile | null): string =>
  a?.displayName || (a?.username ? `@${a.username}` : "Anonymous");
