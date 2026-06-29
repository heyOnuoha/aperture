import { createClient } from "@/lib/supabase/client";

/** Reads the signed-in user's refill-aware credit balance (display only). */
class CreditService {
  async get(): Promise<number | null> {
    const supabase = createClient();
    if (!supabase) return null;
    const { data, error } = await supabase.rpc("current_credits");
    if (error) return null;
    return typeof data === "number" ? data : null;
  }
}

export const creditService = new CreditService();
