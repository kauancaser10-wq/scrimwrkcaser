import { Navigate, Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import { canReadTeam } from "@/lib/team-access";
import { supabase } from "@/integrations/supabase/client";
import { DEMO_AUTH_KEY, DEMO_USER_ID } from "@/lib/demo-auth";

// The session lives in the browser, so this gate (and everything under it) renders client-side only.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    if (
      import.meta.env.DEV &&
      typeof window !== "undefined" &&
      window.localStorage.getItem(DEMO_AUTH_KEY) === "true"
    ) {
      return {
        isMember: true,
        isModerator: true,
        user: { id: DEMO_USER_ID, email: "modteste@local.test" },
      };
    }
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    const { error: joinError } = await supabase.rpc("enter_team_as_member");
    if (joinError) throw joinError;
    const { data: isModerator, error } = await supabase.rpc("has_role", {
      _user_id: data.user.id,
      _role: "moderator",
    });
    if (error) throw error;
    const { data: isMember, error: memberError } = await supabase.rpc("has_role", {
      _user_id: data.user.id,
      _role: "member",
    });
    if (memberError) throw memberError;
    return {
      isMember: isMember === true,
      isModerator: isModerator === true,
      user: { id: data.user.id, email: data.user.email ?? "" },
    };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { isModerator, isMember } = Route.useRouteContext();
  const isLobby = typeof window !== "undefined" && window.location.pathname === "/lobby";
  if (canReadTeam(isMember, isModerator) || isLobby) return <Outlet />;

  return <Navigate to="/lobby" replace />;
}
