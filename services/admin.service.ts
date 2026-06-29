import { IAdminUser } from "@/interfaces/admin.interface";
import { createClient } from "@/lib/supabase/client";

interface IUserRow {
  id: string;
  email: string;
  credits: number;
  is_admin: boolean;
  refreshed_on: string;
}

/** Admin-only operations. All authorization is enforced server-side in the
 *  SECURITY DEFINER functions (which check the caller's is_admin). */
class AdminService {
  async isAdmin(): Promise<boolean> {
    const supabase = createClient();
    if (!supabase) return false;
    const { data, error } = await supabase.rpc("is_admin");
    return !error && data === true;
  }

  async listUsers(): Promise<IAdminUser[]> {
    const supabase = createClient();
    if (!supabase) return [];
    const { data, error } = await supabase.rpc("admin_list_users");
    if (error) throw error;
    return ((data ?? []) as IUserRow[]).map((r) => ({
      id: r.id,
      email: r.email,
      credits: r.credits,
      isAdmin: r.is_admin,
      refreshedOn: r.refreshed_on,
    }));
  }

  /** Add (or subtract, with a negative amount) credits for a user. Returns the new balance. */
  async addCredits(target: string, amount: number): Promise<number> {
    const supabase = createClient();
    if (!supabase) throw new Error("Not configured.");
    const { data, error } = await supabase.rpc("admin_add_credits", { target, amount });
    if (error) throw error;
    return data as number;
  }
}

export const adminService = new AdminService();
