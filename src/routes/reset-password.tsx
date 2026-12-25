import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";

const TITLE = "Nova senha — Scrim Database";
const DESCRIPTION = "Crie uma nova senha para a sua conta do Scrim Database.";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  // "checking" until we know whether the e-mail link opened a recovery session.
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");

  useEffect(() => {
    const fromLink = window.location.hash.includes("type=recovery");
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setState(data.session || fromLink ? "ready" : "invalid");
    });
    return () => {
      active = false;
    };
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error("Não foi possível salvar a nova senha. Peça um novo link e tente de novo.");
      return;
    }
    toast.success("Senha alterada!");
    navigate({ to: "/", replace: true });
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-[400px] rounded-xl border border-border bg-card p-5">
        <h1 className="mb-4 text-lg font-bold">Criar nova senha</h1>
        {state === "checking" && <p className="text-muted-foreground">Verificando o link…</p>}
        {state === "invalid" && (
          <p className="text-[0.9rem] text-muted-foreground">
            Este link não é válido ou já expirou.{" "}
            <Link to="/auth" className="font-semibold text-side-blue hover:underline">
              Voltar para entrar
            </Link>
          </p>
        )}
        {state === "ready" && (
          <form onSubmit={submit} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5 text-[0.84rem] text-muted-foreground">
              Nova senha
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-[0.92rem] text-foreground focus:outline-hidden focus:ring-1 focus:ring-ring"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="cursor-pointer rounded-lg bg-primary px-3.5 py-2.5 text-[0.9rem] font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
            >
              {busy ? "Salvando…" : "Salvar nova senha"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
