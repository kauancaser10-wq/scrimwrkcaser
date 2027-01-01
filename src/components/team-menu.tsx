import { useState, type ReactNode } from "react";
import { Menu, UserRound, Settings, LogOut } from "lucide-react";
import { ChampionPortrait } from "@/components/champion-portrait";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function TeamMenu({
  email,
  role,
  teamName,
  teamTag,
  playerPool = "",
  items,
  onNavigate,
  onSignOut,
  accountAction,
  children,
}: {
  email: string;
  role: string;
  teamName?: string;
  teamTag?: string;
  playerPool?: string;
  items: { id: string; label: string; active: boolean }[];
  onNavigate: (id: string) => void;
  onSignOut: () => void;
  accountAction?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const poolChampions = playerPool
    .split(",")
    .map((champion) => champion.trim())
    .filter(Boolean);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Abrir menu"
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-card-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </SheetTrigger>
      <SheetContent className="flex w-[min(360px,92vw)] flex-col overflow-y-auto border-border bg-card">
        <SheetHeader className="text-left">
          <SheetTitle>Menu do time</SheetTitle>
          <SheetDescription>
            {teamName ?? "FPP NOVA"} · conta, canais e configurações.
          </SheetDescription>
        </SheetHeader>
        <section
          aria-labelledby="menu-account"
          className="mt-6 rounded-xl border border-border bg-background p-4"
        >
          <h2 id="menu-account" className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <UserRound className="h-4 w-4" aria-hidden="true" /> Minha conta
          </h2>
          <p className="break-all text-sm text-foreground">{email}</p>
          <p className="mt-2 text-xs text-muted-foreground">{role}</p>
          {accountAction && <div className="mt-3">{accountAction}</div>}
        </section>
        <section
          aria-labelledby="menu-team-info"
          className="mt-3 rounded-xl border border-border bg-background p-4"
        >
          <h2 id="menu-team-info" className="text-sm font-semibold">
            Informações do time
          </h2>
          <p className="mt-2 text-sm text-foreground">
            {teamName ?? "FPP NOVA"}
            {teamTag ? ` [${teamTag}]` : ""}
          </p>
          <p className="mt-3 text-xs font-semibold text-muted-foreground">Pool do seu perfil</p>
          {poolChampions.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {poolChampions.map((champion) => (
                <span
                  key={champion}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-1.5 py-1 text-xs"
                >
                  <ChampionPortrait name={champion} size={28} />
                  {champion}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">
              Adicione seus campeões em Editar perfil.
            </p>
          )}
        </section>
        <nav aria-label="Atalhos do time" className="my-5 grid gap-1">
          <h2 className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Navegação
          </h2>
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={item.active ? "page" : undefined}
              onClick={() => {
                onNavigate(item.id);
                setOpen(false);
              }}
              className={`cursor-pointer rounded-lg px-3 py-3 text-left text-sm font-semibold transition-colors hover:bg-card-hover ${item.active ? "bg-primary/15 text-primary" : "text-foreground"}`}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <section aria-labelledby="menu-settings" className="border-t border-border pt-4">
          <h2 id="menu-settings" className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Settings className="h-4 w-4" aria-hidden="true" /> Configurações
          </h2>
          <div className="grid gap-3">{children}</div>
        </section>
        <button
          type="button"
          onClick={onSignOut}
          className="mt-auto flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-3 text-sm font-semibold text-loss hover:bg-card-hover"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" /> Sair da conta
        </button>
      </SheetContent>
    </Sheet>
  );
}
