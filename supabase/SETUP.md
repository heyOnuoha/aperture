# Supabase setup (no SQL — all via the dashboard)

Auth + persistence + realtime run on Supabase. Data access uses the Supabase
client (`supabase.from("diagrams")…`); there is no SQL in the app. Set this up
once in the Supabase dashboard.

## 1. Keys → `.env.local`
Project Settings → API:

```
NEXT_PUBLIC_SUPABASE_URL=...      # Project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=... # anon public key
```

## 2. Create the schema

**Fastest:** SQL Editor → paste [`supabase/schema.sql`](./schema.sql) → Run. Done
(table + RLS + indexes + Realtime). Skip to step 4 to confirm Realtime is on.

Prefer no SQL? Do it by hand in the Table Editor instead:

### `diagrams` table (Table Editor → New table)
Name: **diagrams**. Enable **Row Level Security**. Columns:

| column      | type          | default / notes                          |
|-------------|---------------|------------------------------------------|
| id          | uuid          | Primary key · default `gen_random_uuid()` (toggle in UI) |
| owner       | uuid          | Foreign key → `auth.users.id` (on delete cascade) · not null |
| title       | text          | default `Untitled` · not null            |
| data        | jsonb         | not null (holds `{ diagram, overrides }`)|
| is_public   | bool          | default `false` · not null (readable by link / live-collab) |
| is_published| bool          | default `false` · not null (listed on Explore — view + clone) |
| share_id    | text          | **Unique** · not null (the app sets this) |
| created_at  | timestamptz   | default `now()` (toggle in UI)           |
| updated_at  | timestamptz   | default `now()` (the app updates it)     |

No triggers needed — the app generates `share_id` and sets `updated_at` on save.

## 3. RLS policies (Authentication → Policies → New policy → templates)
Add five policies on **diagrams** (use the dashboard templates; the expressions go
in the policy's USING / WITH CHECK fields):

| policy            | command | roles                    | USING / WITH CHECK            |
|-------------------|---------|--------------------------|-------------------------------|
| read own          | SELECT  | authenticated            | `auth.uid() = owner`          |
| read public       | SELECT  | anon, authenticated      | `is_public = true`            |
| insert own        | INSERT  | authenticated            | WITH CHECK `auth.uid() = owner` |
| update own        | UPDATE  | authenticated            | `auth.uid() = owner` (both)   |
| delete own        | DELETE  | authenticated            | `auth.uid() = owner`          |

## 4. (Optional) Realtime — live updates
The app works fully **without** this; it only adds live cross-tab/user refresh of
the My-diagrams / Explore / shared views. Realtime is included on the **free tier**.
`schema.sql` already tries to enable it; or do it by hand: Database → **Replication**
→ `supabase_realtime` → toggle **diagrams** on. (Realtime respects RLS.)

That's it — sign up, design, **Save**, and **Share**.
