import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";

// The session lives in the browser, so this gate (and everything under it) renders client-side only.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    const { data: isModerator, error } = await supabase.rpc("has_role", {
      _user_id: data.user.id,
      _role: "moderator",
    });
    if (error) throw error;
    return {
      isModerator: isModerator === true,
      user: { id: data.user.id, email: data.user.email ?? "" },
    };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return <Outlet />;
}
