import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { TeamLobby } from "@/components/team-lobby";
import { profileQuery } from "@/lib/profile-cloud";
import { DEMO_AUTH_KEY, DEMO_USER_ID } from "@/lib/demo-auth";
import type { Team } from "@/lib/team-lobby";

export const Route = createFileRoute("/_authenticated/lobby")({
  component: LobbyPage,
});

function LobbyPage() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const isDemo = import.meta.env.DEV && user.id === DEMO_USER_ID;
  const { data: nick } = useQuery({ ...profileQuery(user.id), enabled: !isDemo });

  function enterTeam(team: Team) {
    if (isDemo) {
      void navigate({ to: "/", replace: true, search: {} });
      return;
    }
    void navigate({
      to: "/",
      replace: true,
      search: {},
    });
  }

  function signOutDemo() {
    window.localStorage.removeItem(DEMO_AUTH_KEY);
    void navigate({ to: "/auth", replace: true });
  }

  return (
    <TeamLobby
      userId={user.id}
      nick={isDemo ? "Mod teste" : (nick ?? "Usuário")}
      onEnterTeam={enterTeam}
      demoMode={isDemo}
      onSignOut={isDemo ? signOutDemo : undefined}
    />
  );
}
