import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const denied = { tokens: null, error: "Nick ou senha incorretos." };
export async function authenticateNick(nick: string, password: string) {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: profile, error: lookupError } = await supabaseAdmin.from("profiles").select("user_id").eq("nick", nick).maybeSingle();
    if (lookupError) return { tokens: null, error: "Não foi possível entrar agora. Tente novamente." };
    let email = `${nick}@unregistered.invalid`;
    if (profile) {
      const { data, error } = await supabaseAdmin.auth.admin.getUserById(profile.user_id);
      if (error) return denied;
      email = data.user.email ?? email;
    }
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return { tokens: null, error: "Não foi possível entrar agora. Use o e-mail ou Google." };
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      } },
    });
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !data.session) return denied;
    return { tokens: { access_token: data.session.access_token, refresh_token: data.session.refresh_token }, error: null };
  } catch {
    // Never log the input, auth result, tokens, password or resolved email.
    return { tokens: null, error: "Não foi possível entrar agora. Use o e-mail ou Google." };
  }
}