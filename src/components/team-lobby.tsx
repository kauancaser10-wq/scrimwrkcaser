import { useState, type FormEvent } from "react";
import { Plus, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TeamChannels } from "@/components/team-channels";
import {
  DEFAULT_TEAM,
  readTeams,
  readSelectedTeam,
  saveCustomTeam,
  selectTeam,
  type Team,
} from "@/lib/team-lobby";
import { cn } from "@/lib/utils";

const field =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-ring";
const button =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-border px-3.5 py-2.5 text-sm font-semibold transition-colors hover:bg-card-hover";

export function TeamLobby({
  userId,
  nick,
  onEnterTeam,
  demoMode = false,
  onSignOut,
}: {
  userId: string;
  nick: string;
  onEnterTeam: (team: Team) => void;
  demoMode?: boolean;
  onSignOut?: () => void;
}) {
  const [teams, setTeams] = useState<Team[]>(() => readTeams());
  const [selectedId, setSelectedId] = useState(() => readSelectedTeam(userId).id);
  const [createOpen, setCreateOpen] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamTag, setTeamTag] = useState("");

  function createTeam(event: FormEvent) {
    event.preventDefault();
    const name = teamName.trim();
    const tag = teamTag
      .trim()
      .replace(/[^A-Za-z0-9]/g, "")
      .slice(0, 5)
      .toUpperCase();
    if (name.length < 2) {
      toast.error("Informe o nome do time.");
      return;
    }
    if (tag.length < 2) {
      toast.error("Informe uma sigla com pelo menos 2 caracteres.");
      return;
    }
    const team: Team = {
      id: crypto.randomUUID(),
      name,
      tag,
      role: "Capitão / Moderador",
      createdAt: new Date().toISOString(),
      ownerId: userId,
    };
    saveCustomTeam(team);
    setTeams(readTeams());
    setSelectedId(team.id);
    selectTeam(team, userId, team.role);
    setTeamName("");
    setTeamTag("");
    setCreateOpen(false);
    toast.success(`${team.name} criado. Você é o capitão e moderador deste time.`);
  }

  function enterTeam(team: Team) {
    selectTeam(team, userId, team.ownerId === userId ? "Capitão / Moderador" : "Membro");
    setSelectedId(team.id);
    onEnterTeam(team);
  }

  return (
    <main className="min-h-screen p-4 sm:p-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-side-blue">
              Central do jogador
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Escolha seu time</h1>
          </div>
          <div className="flex gap-2">
            {onSignOut && (
              <button type="button" className={button} onClick={onSignOut}>
                Sair do teste
              </button>
            )}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    button,
                    "bg-primary text-primary-foreground border-primary hover:bg-primary/90",
                  )}
                >
                  <Plus className="h-4 w-4" /> Criar time
                </button>
              </DialogTrigger>
              <DialogContent className="border-border bg-card">
                <DialogHeader>
                  <DialogTitle>Criar um novo time</DialogTitle>
                  <DialogDescription>
                    Você será registrado como capitão e moderador deste time.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={createTeam} className="grid gap-3">
                  <label className="grid gap-1.5 text-sm">
                    Nome do time
                    <input
                      value={teamName}
                      onChange={(event) => setTeamName(event.target.value)}
                      className={field}
                      placeholder="Ex: Red Wolves"
                      maxLength={40}
                    />
                  </label>
                  <label className="grid gap-1.5 text-sm">
                    Sigla
                    <input
                      value={teamTag}
                      onChange={(event) => setTeamTag(event.target.value)}
                      className={field}
                      placeholder="Ex: RW"
                      maxLength={5}
                    />
                  </label>
                  <button
                    type="submit"
                    className={cn(button, "bg-primary text-primary-foreground border-primary")}
                  >
                    Criar time
                  </button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        {demoMode && (
          <p className="mb-4 rounded-lg border border-warn/30 bg-warn/10 px-4 py-3 text-sm text-warn">
            Demonstração local de moderador: times e sugestões ficam só neste navegador; scrims e
            banco real não são acessados.
          </p>
        )}

        <section
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Times disponíveis"
        >
          {teams.map((team) => {
            const demoRole = demoMode && team.id === DEFAULT_TEAM.id;
            const role = selectedId === team.id ? readSelectedTeam(userId).role : "Membro";
            const isModerator = role === "Capitão / Moderador" || demoRole;
            return (
              <article
                key={team.id}
                className={cn(
                  "relative overflow-hidden rounded-2xl border p-5 transition-all",
                  selectedId === team.id
                    ? "border-primary bg-primary/10 shadow-[0_0_30px_rgba(59,130,246,.12)]"
                    : "border-border bg-card hover:-translate-y-0.5 hover:border-muted-foreground/40",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-background text-sm font-black text-side-blue ring-1 ring-border">
                    {team.tag}
                  </div>
                  {selectedId === team.id ? (
                    <span className="rounded-full bg-primary/15 px-2 py-1 text-[10px] font-bold uppercase text-primary">
                      Time fixado no perfil
                    </span>
                  ) : isModerator ? (
                    <span className="rounded-full bg-warn/15 px-2 py-1 text-[10px] font-bold uppercase text-warn">
                      {demoRole ? "Mod de teste" : "Seu time"}
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-4 text-lg font-bold">{team.name}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  {isModerator ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-warn" />
                  ) : (
                    <Users className="h-3.5 w-3.5" />
                  )}
                  {demoRole ? "Moderador (demonstração)" : role}
                </p>
                <button
                  type="button"
                  onClick={() => enterTeam(team)}
                  className={cn(
                    button,
                    "mt-5 w-full",
                    selectedId === team.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background",
                  )}
                >
                  {demoMode ? "Selecionar time de teste" : "Entrar no lobby"}
                </button>
              </article>
            );
          })}
        </section>

        <section className="mt-7" aria-labelledby="channels-title">
          <div className="mb-3 flex items-center gap-2">
            <h2 id="channels-title" className="text-lg font-bold">
              Canais do projeto
            </h2>
          </div>
          <TeamChannels nick={nick} />
        </section>
      </div>
    </main>
  );
}
