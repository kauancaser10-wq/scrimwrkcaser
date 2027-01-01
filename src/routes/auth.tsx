import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { signInByNick } from "@/lib/nick-login.functions";
import { profileNickSchema } from "@/lib/profile-nick";
import { DEMO_AUTH_KEY, DEMO_LOGIN, DEMO_PASSWORD } from "@/lib/demo-auth";

import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { TEAM_NAME } from "@/lib/scrims";

const TITLE = "Entrar — Scrims";
const DESCRIPTION = "Entre na sua conta para ver e registrar suas scrims em qualquer aparelho.";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";

const fieldCls =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-[0.92rem] text-foreground placeholder:text-muted-foreground/60 focus:outline-hidden focus:ring-1 focus:ring-ring";
const labelCls = "flex flex-col gap-1.5 text-[0.84rem] text-muted-foreground";
const linkCls = "cursor-pointer font-semibold text-side-blue hover:underline";

function GoogleLogo() {
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className="size-[18px]!"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nick, setNick] = useState("");
  const nicknameLogin = useMutation({ mutationFn: useServerFn(signInByNick) });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Already signed in (or just back from Google, Lovable or the confirmation e-mail): open the team lobby.
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) navigate({ to: "/lobby", replace: true });
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setNotice(null);
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      if (mode === "signin") {
        if (
          import.meta.env.DEV &&
          email.trim().toLowerCase() === DEMO_LOGIN &&
          password === DEMO_PASSWORD
        ) {
          localStorage.setItem(DEMO_AUTH_KEY, "true");
          navigate({ to: "/lobby", replace: true });
          return;
        }
        if (!email.includes("@")) {
          const parsed = profileNickSchema.safeParse(email);
          if (!parsed.success) {
            toast.error("Informe seu nick ou e-mail.");
            return;
          }
          const result = await nicknameLogin.mutateAsync({ data: { nick: parsed.data, password } });
          if (result.error || !result.tokens) {
            toast.error(result.error ?? "Nick ou senha incorretos.");
            return;
          }
          const { error } = await supabase.auth.setSession(result.tokens);
          if (error) {
            toast.error("Não foi possível abrir a sessão. Tente novamente.");
            return;
          }
          navigate({ to: "/lobby", replace: true });
          return;
        }
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          toast.error(
            error.code === "email_not_confirmed"
              ? "Confirme seu e-mail pelo link que enviamos antes de entrar."
              : "E-mail ou senha incorretos.",
          );
          return;
        }
        navigate({ to: "/lobby", replace: true });
      } else if (mode === "signup") {
        const parsed = profileNickSchema.safeParse(nick);
        if (!parsed.success) {
          toast.error("Use um nick de 3 a 32 letras, números, ponto, hífen ou sublinhado.");
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin, data: { nick: parsed.data } },
        });
        if (error) {
          toast.error(
            error.code === "weak_password"
              ? "Senha fraca. Use pelo menos 6 caracteres."
              : "Não foi possível criar a conta. Confira o e-mail e se o nick já está em uso.",
          );
          return;
        }
        if (data.session) navigate({ to: "/lobby", replace: true });
        else setNotice("Conta criada! Abra o link que enviamos para o seu e-mail para confirmar.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) {
          toast.error("Não foi possível enviar o e-mail. Tente de novo em instantes.");
          return;
        }
        setNotice(
          "Se existir uma conta com esse e-mail, enviamos um link para criar uma nova senha.",
        );
      }
    } catch {
      toast.error(
        "Não foi possível entrar em contato agora. Verifique a conexão e tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function oauth(provider: "google" | "lovable") {
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) {
      toast.error("Não foi possível entrar. Tente de novo.");
      return;
    }
    if (result.redirected) return;
    navigate({ to: "/lobby", replace: true });
  }

  const heading =
    mode === "signin" ? "Entrar" : mode === "signup" ? "Criar conta" : "Recuperar senha";

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-[400px]">
        <div className="mb-5 text-center">
          <p className="text-2xl font-bold">
            <span className="text-side-blue">SCRIMS</span>
          </p>
          <p className="text-[0.8rem] text-muted-foreground">
            {TEAM_NAME} — scrims salvas na nuvem, em qualquer aparelho.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h1 className="mb-4 text-lg font-bold">{heading}</h1>

          {mode !== "forgot" && (
            <>
              <div className="flex flex-col gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => oauth("google")}
                  className="h-10 w-full gap-2.5 border-[#8E918F] bg-[#131314] px-3 text-sm font-medium text-[#E3E3E3] hover:bg-[#1f1f20] hover:text-[#E3E3E3]"
                >
                  <GoogleLogo />
                  Continuar com Google
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => oauth("lovable")}
                  className="h-10 w-full gap-2.5 px-3 text-sm font-medium"
                >
                  <LovableMark className="size-[18px]!" />
                  Continuar com Lovable
                </Button>
              </div>
              <div className="my-4 flex items-center gap-3 text-[0.76rem] uppercase text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                ou com nick / e-mail
                <span className="h-px flex-1 bg-border" />
              </div>
            </>
          )}

          <form onSubmit={submit} className="flex flex-col gap-3">
            {mode === "signup" && (
              <label className={labelCls}>
                Nick da conta
                <input
                  aria-label="Nick da conta"
                  required
                  minLength={3}
                  maxLength={32}
                  autoComplete="username"
                  value={nick}
                  onChange={(e) => setNick(e.target.value)}
                  className={fieldCls}
                />
                <span className="text-xs">
                  Seu nick será mostrado na lista de pessoas. O e-mail fica privado.
                </span>
              </label>
            )}
            <label className={labelCls}>
              {mode === "signin" ? "Nick ou e-mail" : "E-mail"}
              <input
                type={mode === "signin" ? "text" : "email"}
                required
                autoComplete={mode === "signin" ? "username" : "email"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldCls}
              />
            </label>
            {mode !== "forgot" && (
              <label className={labelCls}>
                Senha
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={fieldCls}
                />
              </label>
            )}
            {notice && (
              <p
                role="status"
                className="rounded-lg border border-win/40 bg-win/10 px-3 py-2 text-[0.86rem] text-win"
              >
                {notice}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="cursor-pointer rounded-lg bg-primary px-3.5 py-2.5 text-[0.9rem] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {busy
                ? "Aguarde…"
                : mode === "signin"
                  ? "Entrar"
                  : mode === "signup"
                    ? "Criar conta"
                    : "Enviar link"}
            </button>
          </form>
          {import.meta.env.DEV && mode === "signin" && (
            <p className="mt-4 rounded-lg border border-warn/30 bg-warn/10 p-3 text-xs text-warn">
              Acesso de demonstração local: nick <strong>{DEMO_LOGIN}</strong> · senha{" "}
              <strong>{DEMO_PASSWORD}</strong>. Não acessa nem altera o banco real.
            </p>
          )}
          {mode === "signin" && (
            <p className="mt-3 text-xs text-muted-foreground">
              Já usava Google? Entre com Google e abra Minha conta e nick para definir uma senha por
              e-mail. Continua sendo a mesma conta.
            </p>
          )}

          <div className="mt-4 flex flex-col gap-2 text-center text-[0.84rem] text-muted-foreground">
            {mode === "signin" && (
              <>
                <button type="button" className={linkCls} onClick={() => switchMode("forgot")}>
                  Esqueci minha senha
                </button>
                <span>
                  Ainda não tem conta?{" "}
                  <button type="button" className={linkCls} onClick={() => switchMode("signup")}>
                    Criar conta
                  </button>
                </span>
              </>
            )}
            {mode !== "signin" && (
              <span>
                Já tem conta?{" "}
                <button type="button" className={linkCls} onClick={() => switchMode("signin")}>
                  Entrar
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
