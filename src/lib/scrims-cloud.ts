import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { fromRow, toRow, type Scrim } from "@/lib/scrims";

const PAGE = 1000;
const CHUNK = 100;

/** Every scrim of the signed-in account, newest first. Reads page by page past the response cap. */
async function fetchScrims(): Promise<Scrim[]> {
  const out: Scrim[] = [];
  for (;;) {
    const { data, error } = await supabase
      .from("scrims")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(out.length, out.length + PAGE - 1);
    if (error) throw error;
    if (data.length === 0) return out;
    out.push(...data.map(fromRow));
  }
}

export const scrimsQuery = queryOptions({ queryKey: ["scrims"], queryFn: fetchScrims });

/** Saves scrims keeping the list order (first item = newest). */
export async function insertScrims(list: Omit<Scrim, "id">[]): Promise<void> {
  const now = Date.now();
  const rows = list.map((s, i) => ({
    ...toRow(s),
    created_at: new Date(now - i).toISOString(),
  }));
  for (let i = 0; i < rows.length; i += CHUNK) {
    const { error } = await supabase.from("scrims").insert(rows.slice(i, i + CHUNK));
    if (error) throw error;
  }
}

export async function deleteScrims(ids: string[]): Promise<void> {
  for (let i = 0; i < ids.length; i += CHUNK) {
    const { error } = await supabase
      .from("scrims")
      .delete()
      .in("id", ids.slice(i, i + CHUNK));
    if (error) throw error;
  }
}

/** Backup import: the new list is saved first, so a failure never leaves the account empty. */
export async function replaceScrims(list: Omit<Scrim, "id">[], oldIds: string[]): Promise<void> {
  await insertScrims(list);
  await deleteScrims(oldIds);
}

const BUCKET = "scrim-images";
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/** Stores an image inside the account's own folder and returns where it was saved. */
export async function uploadScrimImage(userId: string, file: File): Promise<string> {
  const ext =
    (file.name.split(".").pop() ?? "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type || "image/png" });
  if (error) throw error;
  return path;
}

export async function removeScrimImages(paths: string[]): Promise<void> {
  if (!paths.length) return;
  const { error } = await supabase.storage.from(BUCKET).remove(paths);
  if (error) throw error;
}

/** Temporary links to show the account's private images. */
export const scrimImagesQuery = (paths: string[]) =>
  queryOptions({
    queryKey: ["scrim-images", paths],
    staleTime: 30 * 60_000,
    queryFn: async (): Promise<Record<string, string>> => {
      const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(paths, 3600);
      if (error) throw error;
      const out: Record<string, string> = {};
      for (const item of data) if (item.path && item.signedUrl) out[item.path] = item.signedUrl;
      return out;
    },
  });

/** Day the team started registering bans, used until the account picks another one. */
export const BANS_SINCE_DEFAULT = "2026-12-25";

export const bansSinceQuery = queryOptions({
  queryKey: ["bans-since"],
  queryFn: async (): Promise<string> => {
    const { data, error } = await supabase
      .from("team_settings")
      .select("bans_since")
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data?.bans_since ?? BANS_SINCE_DEFAULT;
  },
});

export async function saveBansSince(date: string): Promise<void> {
  const { data, error: readError } = await supabase
    .from("team_settings")
    .select("owner_id")
    .limit(1)
    .maybeSingle();
  if (readError) throw readError;
  const { error } = await supabase
    .from("team_settings")
    .upsert({ ...(data ? { owner_id: data.owner_id } : {}), bans_since: date });
  if (error) throw error;
}
