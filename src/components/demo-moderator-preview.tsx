import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { TeamMenu } from "@/components/team-menu";
import { TeamChannels } from "@/components/team-channels";
import { SiteColorSettings } from "@/components/site-color-settings";
import { AccountSettings } from "@/components/account-settings";
import { DEMO_AUTH_KEY } from "@/lib/demo-auth";
import { readSelectedTeam } from "@/lib/team-lobby";
import { readPlayerProfile } from "@/lib/player-profile";

const tabs = [
  { id: "register", label: "+ Registrar Scrim" },
  { id: "champs", label: "Campeões & Aparição" },
  { id: "problems", label: "Problemas no Contra" },
  { id: "history", label: "Histórico" },
  { id: "meta", label: "Meta & Tier List" },
];

const sampleScrims = [
  { opponent: "Red Wolves", result: "Vitória", side: "Azul", date: "28/12/2026" },
  { opponent: "Team Eclipse", result: "Derrota", side: "Vermelho", date: "27/12/2026" },
];

const button =
  "cursor-pointer rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold hover:bg-card-hover";
const field =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";

export function DemoModeratorPreview() {
  const [activeTab, setActiveTab] = useState("register");
  const navigate = useNavigate();
  const team = readSelectedTeam("local-demo-moderator");
  const [playerPool, setPlayerPool] = useState(
    () => readPlayerProfile("local-demo-moderator").championPool,
  );

  function signOut() {
    localStorage.removeItem(DEMO_AUTH_KEY);
    void navigate({ to: "/auth", replace: true });
  }

  function previewAction(event?: FormEvent) {
    event?.preventDefault();
    toast.info("Prévia de moderador: esta ação não grava no banco real.");
  }

  function exportSample() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(sampleScrims, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "scrims-demo.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <main className="min-h-screen p-4">
      <div className="mx-auto max-w-[1160px]">
        <header className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border pb-3.5">
          <div>
            <h1 className="text-2xl font-bold">
              <span className="text-side-blue">SCRIMS</span>
            </h1>
            <p className="text-[0.8rem] font-bold tracking-wide text-warn">{team.name}</p>
            <small className="text-[0.8rem] text-muted-foreground">Prévia local — Moderador</small>
          </div>
          <TeamMenu
            email="Mod teste"
            role="Moderador (demonstração)"
            teamName={team.name}
            teamTag={team.tag}
            playerPool={playerPool}
            items={[
              { id: "lobby", label: "Voltar aos times", active: false },
              ...tabs.map((tab) => ({ ...tab, active: activeTab === tab.id })),
            ]}
            onNavigate={(id) => {
              if (id === "lobby") void navigate({ to: "/lobby" });
              else setActiveTab(id);
            }}
            onSignOut={signOut}
            accountAction={
              <AccountSettings
                userId="local-demo-moderator"
                email=""
                localOnly
                nickFallback="modteste"
                teamName={team.name}
                teamTag={team.tag}
                onChangeTeam={() => void navigate({ to: "/lobby" })}
                onPlayerPoolSaved={setPlayerPool}
              />
            }
          >
            <p className="text-xs text-warn">
              Ferramentas de moderador — demonstração sem gravação na nuvem.
            </p>
            <details className="overflow-hidden rounded-lg border border-border bg-background">
              <summary className="cursor-pointer px-3 py-3 text-sm font-semibold hover:bg-card-hover">
                Canais do projeto
              </summary>
              <div className="border-t border-border p-3">
                <TeamChannels nick="Mod teste" compact />
              </div>
            </details>
            <details className="overflow-hidden rounded-lg border border-border bg-background">
              <summary className="cursor-pointer px-3 py-3 text-sm font-semibold hover:bg-card-hover">
                Aparência e cores
              </summary>
              <div className="border-t border-border p-3">
                <SiteColorSettings />
              </div>
            </details>
            <details className="overflow-hidden rounded-lg border border-border bg-background">
              <summary className="cursor-pointer px-3 py-3 text-sm font-semibold hover:bg-card-hover">
                Configurações do time
              </summary>
              <div className="grid gap-2 border-t border-border p-3">
                <label className="grid gap-1 text-xs text-muted-foreground">
                  Início do registro de bans
                  <input type="date" defaultValue="2026-12-25" className={field} />
                </label>
                <button type="button" className={button} onClick={() => previewAction()}>
                  Configurar matchups
                </button>
                <button type="button" className={button} onClick={() => previewAction()}>
                  Ranking de jogadores
                </button>
              </div>
            </details>
            <details className="overflow-hidden rounded-lg border border-border bg-background">
              <summary className="cursor-pointer px-3 py-3 text-sm font-semibold hover:bg-card-hover">
                Moderação e membros
              </summary>
              <div className="grid gap-2 border-t border-border p-3">
                <button type="button" className={button} onClick={() => previewAction()}>
                  Aprovações de membros
                </button>
                <button type="button" className={button} onClick={() => previewAction()}>
                  Pessoas do time
                </button>
                <button type="button" className={button} onClick={() => previewAction()}>
                  Convite de moderador
                </button>
              </div>
            </details>
            <details className="overflow-hidden rounded-lg border border-border bg-background">
              <summary className="cursor-pointer px-3 py-3 text-sm font-semibold hover:bg-card-hover">
                Backup das scrims
              </summary>
              <div className="grid gap-2 border-t border-border p-3">
                <button type="button" className={button} onClick={exportSample}>
                  Exportar JSON de exemplo
                </button>
                <label className={`${button} text-center`}>
                  Importar JSON (prévia)
                  <input
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={() => previewAction()}
                  />
                </label>
              </div>
            </details>
          </TeamMenu>
        </header>

        <p className="mb-4 rounded-lg border border-warn/30 bg-warn/10 px-4 py-3 text-sm text-warn">
          Modo de teste: abas e controles estão liberados para você visualizar. Nenhuma partida ou
          configuração é salva no banco.
        </p>

        <section
          className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4"
          aria-label="Resumo de exemplo"
        >
          {[
            ["Scrims", "12"],
            ["Win rate", "67%"],
            ["WR Azul", "75%"],
            ["WR Vermelho", "58%"],
          ].map(([label, value]) => (
            <article key={label} className="rounded-xl border border-border bg-card p-3.5">
              <p className="text-xs uppercase text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-bold">{value}</p>
            </article>
          ))}
        </section>

        <nav className="mb-4 flex flex-wrap gap-2" aria-label="Abas da prévia">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-current={activeTab === tab.id ? "page" : undefined}
              className={`${button} ${activeTab === tab.id ? "border-primary bg-primary/15 text-primary" : "text-muted-foreground"}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <section className="rounded-xl border border-border bg-card p-4">
          {activeTab === "register" && (
            <form onSubmit={previewAction} className="grid gap-3 sm:grid-cols-2">
              <h2 className="text-lg font-bold sm:col-span-2">Registrar scrim — teste</h2>
              <label className="grid gap-1 text-sm text-muted-foreground">
                Adversário
                <input className={field} placeholder="Ex: Team Alpha" />
              </label>
              <label className="grid gap-1 text-sm text-muted-foreground">
                Data
                <input type="date" className={field} />
              </label>
              <label className="grid gap-1 text-sm text-muted-foreground">
                Nossos picks
                <input className={field} placeholder="Gwen, Hecarim..." />
              </label>
              <label className="grid gap-1 text-sm text-muted-foreground">
                Bans
                <input className={field} placeholder="Opcional" />
              </label>
              <button
                type="submit"
                className={`${button} bg-primary text-primary-foreground sm:col-span-2`}
              >
                Testar salvamento
              </button>
            </form>
          )}
          {activeTab === "champs" && (
            <PreviewTable
              title="Campeões & Aparição"
              headers={["Campeão", "Picks", "WR", "Aparição", "Status"]}
              rows={[
                ["Gwen", "8", "75%", "62%", "Normal"],
                ["Hecarim", "5", "60%", "48%", "Prioridade"],
                ["Aatrox", "3", "33%", "41%", "Monitorar"],
              ]}
            />
          )}
          {activeTab === "problems" && (
            <PreviewTable
              title="Problemas no Contra"
              headers={["Campeão inimigo", "Jogos", "Derrotas", "WR contra", "Prioridade"]}
              rows={[
                ["Lee Sin", "5", "3", "40%", "Considerar ban"],
                ["Kennen", "4", "2", "50%", "Monitorar"],
              ]}
            />
          )}
          {activeTab === "history" && (
            <div className="grid gap-3">
              <h2 className="text-lg font-bold">Histórico de exemplo</h2>
              {sampleScrims.map((scrim) => (
                <article
                  key={scrim.opponent}
                  className="rounded-lg border border-border bg-background p-4"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <strong>vs {scrim.opponent}</strong>
                    <span className="text-sm text-muted-foreground">
                      {scrim.date} · {scrim.side} · {scrim.result}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Picks: Gwen, Hecarim, Aatrox, Smolder, Lulu
                  </p>
                </article>
              ))}
            </div>
          )}
          {activeTab === "meta" && (
            <PreviewTable
              title="Meta & Tier List"
              headers={["Campeão", "Tier", "Jogos", "Win rate"]}
              rows={[
                ["Gwen", "S", "8", "75%"],
                ["Hecarim", "A", "5", "60%"],
                ["Aatrox", "B", "3", "33%"],
              ]}
            />
          )}
        </section>
      </div>
    </main>
  );
}

function PreviewTable({
  title,
  headers,
  rows,
}: {
  title: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <div className="overflow-x-auto">
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      <table className="w-full min-w-[560px] border-collapse text-sm">
        <thead>
          <tr>
            {headers.map((header) => (
              <th
                key={header}
                className="border-b border-border p-3 text-left text-xs uppercase text-muted-foreground"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell) => (
                <td key={cell} className="border-b border-border p-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
