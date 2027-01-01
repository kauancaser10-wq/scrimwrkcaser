import { supabase } from "@/integrations/supabase/client";

export const profileQuery = (userId: string) => ({
  queryKey: ["account-nick", userId],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("nick")
      .eq("user_id", userId)
      .single();
    if (error) throw error;
    return data.nick;
  },
});
