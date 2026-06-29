/** Supabase config from env. Reads the public URL/anon key; both are required
 *  for auth to work. The app degrades gracefully when they're absent so it still
 *  runs (and stays fully usable anonymously) before Supabase is configured. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** True only when both public values are present. */
export const isSupabaseConfigured = (): boolean => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
