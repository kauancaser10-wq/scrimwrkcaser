import { Outlet, createFileRoute, redirect, useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";
import { canReadTeam } from "@/lib/team-access";
import { supabase } from "@/integrations/supabase/client";

// The session lives in the browser, so this gate (and everything under it) renders client-side only.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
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
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const [checkFailed, setCheckFailed] = useState(false);
  if (canReadTeam(isMember, isModerator)) return <Outlet />;
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="max-w-sm rounded-xl border border-border bg-card p-5 text-center">
        <h1 className="text-lg font-bold">Aguardando liberação — FPP NOVA</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Seu pedido foi enviado. O moderador precisa aprovar sua entrada antes de você ver as scrims.
        </p>
        <button type="button" disabled={checking} className="mt-4 rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-50" onClick={async () => { setChecking(true); setCheckFailed(false); try { await router.invalidate(); } catch { setCheckFailed(true); } finally { setChecking(false); } }}>{checking ? "Conferindo…" : "Atualizar acesso"}</button>
        {checkFailed && <p role="alert" className="mt-2 text-sm text-loss">Não foi possível conferir. Tente novamente.</p>}
        <button
          className="mt-4 rounded-lg bg-primary px-4 py-2 text-primary-foreground"
          onClick={async () => {
            await queryClient.cancelQueries();
            queryClient.clear();
            await supabase.auth.signOut();
            navigate({ to: "/auth", replace: true });
          }}
        >
          Sair
        </button>
      </div>
    </main>
  );
}
