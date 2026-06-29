import { IDiagramData, IDiagramListItem, IDiagramRecord } from "@/interfaces/persistence.interface";
import { diagramDataSchema } from "@/schemas/persisted.schema";
import { createClient } from "@/lib/supabase/client";

const notConfigured = () =>
  new Error("Saving isn't configured yet. Add Supabase keys to .env.local.");

interface IRow {
  id: string;
  owner: string;
  title: string;
  data: unknown;
  is_public: boolean;
  is_published: boolean;
  share_id: string;
  created_at: string;
  updated_at: string;
}

const toRecord = (r: IRow): IDiagramRecord => ({
  id: r.id,
  owner: r.owner,
  title: r.title,
  data: diagramDataSchema.parse(r.data) as IDiagramData,
  isPublic: r.is_public,
  isPublished: r.is_published,
  shareId: r.share_id,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

/** All diagram persistence goes through here (no Supabase calls in components). */
class DiagramService {
  /** The signed-in user's diagrams, newest first. Empty when unconfigured. */
  async list(): Promise<IDiagramListItem[]> {
    const supabase = createClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("diagrams")
      .select("id, title, is_public, is_published, share_id, updated_at")
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((r) => ({ id: r.id, title: r.title, isPublic: r.is_public, isPublished: r.is_published, shareId: r.share_id, updatedAt: r.updated_at }));
  }

  /** Designs explicitly published to the Explore feed, newest first. */
  async listPublished(limit = 60): Promise<IDiagramListItem[]> {
    const supabase = createClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("diagrams")
      .select("id, title, is_public, is_published, share_id, updated_at")
      .eq("is_published", true)
      .order("updated_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []).map((r) => ({ id: r.id, title: r.title, isPublic: r.is_public, isPublished: r.is_published, shareId: r.share_id, updatedAt: r.updated_at }));
  }

  async get(id: string): Promise<IDiagramRecord> {
    const supabase = createClient();
    if (!supabase) throw notConfigured();
    const { data, error } = await supabase.from("diagrams").select("*").eq("id", id).single();
    if (error) throw error;
    return toRecord(data as IRow);
  }

  /** Read a public diagram by its share id (for read-only share/embed in Phase 4). */
  async getByShareId(shareId: string): Promise<IDiagramRecord> {
    const supabase = createClient();
    if (!supabase) throw notConfigured();
    const { data, error } = await supabase.from("diagrams").select("*").eq("share_id", shareId).single();
    if (error) throw error;
    return toRecord(data as IRow);
  }

  async create(title: string, data: IDiagramData): Promise<IDiagramRecord> {
    const supabase = createClient();
    if (!supabase) throw notConfigured();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error("Sign in to save your design.");
    // share_id generated app-side so the table needs no SQL default/trigger
    const shareId = crypto.randomUUID().replace(/-/g, "");
    const { data: row, error } = await supabase
      .from("diagrams")
      .insert({ owner: auth.user.id, title, data, share_id: shareId })
      .select("*")
      .single();
    if (error) throw error;
    return toRecord(row as IRow);
  }

  async update(id: string, patch: { title?: string; data?: IDiagramData; isPublic?: boolean; isPublished?: boolean }): Promise<IDiagramRecord> {
    const supabase = createClient();
    if (!supabase) throw notConfigured();
    const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.title !== undefined) row.title = patch.title;
    if (patch.data !== undefined) row.data = patch.data;
    if (patch.isPublic !== undefined) row.is_public = patch.isPublic;
    if (patch.isPublished !== undefined) row.is_published = patch.isPublished;
    const { data, error } = await supabase.from("diagrams").update(row).eq("id", id).select("*").single();
    if (error) throw error;
    return toRecord(data as IRow);
  }

  async remove(id: string): Promise<void> {
    const supabase = createClient();
    if (!supabase) throw notConfigured();
    const { error } = await supabase.from("diagrams").delete().eq("id", id);
    if (error) throw error;
  }
}

export const diagramService = new DiagramService();
