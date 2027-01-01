import { useState, type ChangeEvent, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { profileNickSchema } from "@/lib/profile-nick";
import { profileQuery } from "@/lib/profile-cloud";
import { readPlayerProfile, savePlayerProfile, type PlayerProfile } from "@/lib/player-profile";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChampionPortrait } from "@/components/champion-portrait";
import { PICK_LANES } from "@/lib/scrims";
import { championKey, filterChampions, type PickLane } from "@/lib/wildrift-champions";

const LOCAL_NICK_PREFIX = "scrimwrkcaser-profile-nick-preview-";
const MAX_AVATAR_BYTES = 1_000_000;

const button =
  "rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold hover:bg-card-hover disabled:opacity-50";
const field =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-hidden focus:ring-1 focus:ring-ring";

export function AccountSettings({
  userId,
  email,
  localOnly = false,
  nickFallback = "",
  teamName,
  teamTag,
  onChangeTeam,
  onPlayerPoolSaved,
}: {
  userId: string;
  email: string;
  localOnly?: boolean;
  nickFallback?: string;
  teamName?: string;
  teamTag?: string;
  onChangeTeam?: () => void;
  onPlayerPoolSaved?: (pool: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [localNick, setLocalNick] = useState(
    () => localStorage.getItem(`${LOCAL_NICK_PREFIX}${userId}`) ?? nickFallback,
  );
  const [profile, setProfile] = useState<PlayerProfile>(() => readPlayerProfile(userId));
  const [poolSearch, setPoolSearch] = useState("");
  const [poolLane, setPoolLane] = useState<PickLane | "Todas">("Todas");
  const client = useQueryClient();
  const { data: nick, isError } = useQuery({ ...profileQuery(userId), enabled: !localOnly });
  const currentNick = localOnly ? localNick : (draft ?? nick ?? "");
  const championsInPool = profile.championPool
    .split(",")
    .map((champion) => champion.trim())
    .filter(Boolean);
  const poolMatches = poolSearch.trim() ? filterChampions(poolSearch, poolLane) : [];
  const exactPoolMatch = poolMatches.some(
    (champion) => championKey(champion.name) === championKey(poolSearch),
  );

  function addChampionToPool(name: string) {
    const champion = name.trim();
    if (!champion) return;
    setProfile((current) => {
      const names = current.championPool
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      if (names.some((item) => championKey(item) === championKey(champion))) return current;
      return { ...current, championPool: [...names, champion].join(", ") };
    });
    setPoolSearch("");
  }

  function removeChampionFromPool(name: string) {
    setProfile((current) => ({
      ...current,
      championPool: current.championPool
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item && championKey(item) !== championKey(name))
        .join(", "),
    }));
  }

  const saveNick = useMutation({
    mutationFn: async () => {
      const value = profileNickSchema.parse(draft ?? currentNick);
      if (localOnly) {
        localStorage.setItem(`${LOCAL_NICK_PREFIX}${userId}`, value);
        return value;
      }
      const { data, error } = await supabase
        .from("profiles")
        .update({ nick: value })
        .eq("user_id", userId)
        .select("nick")
        .single();
      if (error) throw error;
      return data.nick;
    },
    onSuccess: async (value) => {
      setDraft(value);
      if (localOnly) {
        setLocalNick(value);
        toast.success("Nick de demonstração salvo neste navegador.");
        return;
      }
      await client.invalidateQueries({ queryKey: ["account-nick", userId] });
      await client.invalidateQueries({ queryKey: ["team-people"] });
      toast.success("Nick atualizado.");
    },
    onError: () =>
      toast.error(
        localOnly
          ? "Não foi possível salvar o nick neste navegador."
          : "Não foi possível salvar. Use um nick válido e que ainda não esteja em uso.",
      ),
  });

  const reset = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
    },
    onSuccess: () =>
      toast.success("Confira seu e-mail para definir uma nova senha da mesma conta."),
    onError: () => toast.error("Não foi possível enviar o link. Tente novamente."),
  });

  function chooseAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      toast.error("Escolha uma imagem PNG, JPG ou WebP.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error("A foto deve ter no máximo 1 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        toast.error("Não foi possível carregar essa foto.");
        return;
      }
      const avatar = reader.result;
      setProfile((current) => ({ ...current, avatar }));
    };
    reader.onerror = () => toast.error("Não foi possível ler a foto escolhida.");
    reader.readAsDataURL(file);
  }

  function saveLocalProfile(event: FormEvent) {
    event.preventDefault();
    try {
      savePlayerProfile(userId, profile);
      onPlayerPoolSaved?.(profile.championPool);
      toast.success("Perfil salvo neste navegador.");
    } catch {
      toast.error("Não foi possível salvar. Remova uma foto maior ou libere espaço no navegador.");
    }
  }

  const initials = currentNick.trim().slice(0, 2).toUpperCase() || "?";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={button}>
          Editar perfil
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-xl bg-card">
        <DialogHeader>
          <DialogTitle>Perfil e conta</DialogTitle>
          <DialogDescription>
            Edite como você aparece para o time e gerencie o acesso da sua conta.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="profile">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="profile">Perfil</TabsTrigger>
            <TabsTrigger value="account">Conta</TabsTrigger>
          </TabsList>
          <TabsContent value="profile" className="grid gap-4 pt-2">
            <section className="grid gap-2 rounded-lg border border-border bg-background p-3">
              <div>
                <p className="text-xs text-muted-foreground">Time fixado no perfil</p>
                <p className="mt-1 text-sm font-semibold">
                  {teamName ? `${teamName}${teamTag ? ` [${teamTag}]` : ""}` : "Nenhum time"}
                </p>
              </div>
              {onChangeTeam && (
                <button
                  type="button"
                  className={button}
                  onClick={() => {
                    setOpen(false);
                    onChangeTeam();
                  }}
                >
                  Trocar ou entrar em outro time
                </button>
              )}
            </section>
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 border border-border">
                <AvatarImage src={profile.avatar} alt={`Foto de ${currentNick}`} />
                <AvatarFallback className="bg-primary/15 font-bold text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="grid gap-2">
                <label className={`${button} cursor-pointer text-center`}>
                  Escolher foto
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={chooseAvatar}
                    aria-label="Escolher foto de perfil"
                  />
                </label>
                {profile.avatar && (
                  <button
                    type="button"
                    className="text-xs text-loss hover:underline"
                    onClick={() => setProfile((current) => ({ ...current, avatar: "" }))}
                  >
                    Remover foto
                  </button>
                )}
              </div>
            </div>

            <form onSubmit={saveLocalProfile} className="grid gap-3">
              <label className="grid gap-1.5 text-sm">
                Bio
                <textarea
                  value={profile.bio}
                  onChange={(event) =>
                    setProfile((current) => ({ ...current, bio: event.target.value }))
                  }
                  className={`${field} min-h-24 resize-y`}
                  placeholder="Conte um pouco sobre você..."
                  maxLength={300}
                />
                <span className="text-right text-xs text-muted-foreground">
                  {profile.bio.length}/300
                </span>
              </label>
              <label className="grid gap-1.5 text-sm">
                Jogo ou posição principal
                <input
                  value={profile.gamePosition}
                  onChange={(event) =>
                    setProfile((current) => ({ ...current, gamePosition: event.target.value }))
                  }
                  className={field}
                  placeholder="Ex.: Wild Rift · Jungle"
                  maxLength={60}
                />
              </label>
              <fieldset className="grid gap-2">
                <legend className="text-sm font-medium">Pool de campeões</legend>
                {championsInPool.length > 0 && (
                  <div className="flex flex-wrap gap-2" aria-label="Campeões da sua pool">
                    {championsInPool.map((champion) => (
                      <span
                        key={championKey(champion)}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1.5 text-xs"
                      >
                        <ChampionPortrait name={champion} size={28} />
                        <span>{champion}</span>
                        <button
                          type="button"
                          className="ml-1 rounded px-1 text-muted-foreground hover:bg-card-hover hover:text-foreground"
                          aria-label={`Remover ${champion} da pool`}
                          onClick={() => removeChampionFromPool(champion)}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <label className="grid gap-1.5 text-sm">
                  Pesquisar ou digitar campeão
                  <input
                    type="search"
                    value={poolSearch}
                    onChange={(event) => setPoolSearch(event.target.value)}
                    className={field}
                    placeholder="Ex.: Thresh"
                    aria-label="Pesquisar campeão para adicionar à pool"
                  />
                </label>
                <div
                  role="group"
                  aria-label="Filtrar campeões por rota"
                  className="flex flex-wrap gap-2"
                >
                  {(["Todas", ...PICK_LANES] as const).map((lane) => (
                    <button
                      type="button"
                      key={lane}
                      aria-pressed={poolLane === lane}
                      onClick={() => setPoolLane(lane)}
                      className={`cursor-pointer rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold ${
                        poolLane === lane
                          ? "bg-primary text-primary-foreground"
                          : "bg-background text-muted-foreground hover:bg-card-hover"
                      }`}
                    >
                      {lane}
                    </button>
                  ))}
                </div>
                {poolSearch.trim() && (
                  <div className="grid max-h-48 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
                    {poolMatches.map((champion) => (
                      <button
                        type="button"
                        key={champion.name}
                        aria-label={`Adicionar ${champion.name} à pool`}
                        onClick={() => addChampionToPool(champion.name)}
                        disabled={championsInPool.some(
                          (item) => championKey(item) === championKey(champion.name),
                        )}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background p-2 text-left text-xs hover:border-primary hover:bg-card-hover disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <ChampionPortrait name={champion.name} size={36} />
                        <span>{champion.name}</span>
                      </button>
                    ))}
                  </div>
                )}
                {poolSearch.trim() && !exactPoolMatch && (
                  <button
                    type="button"
                    className={`${button} justify-self-start`}
                    onClick={() => addChampionToPool(poolSearch)}
                  >
                    Adicionar "{poolSearch.trim()}"
                  </button>
                )}
                {poolSearch.trim() && poolMatches.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    Nenhum campeão encontrado no catálogo. Você ainda pode adicionar o nome
                    digitado.
                  </p>
                )}
                <span className="text-xs text-muted-foreground">
                  A opção Todas pesquisa o catálogo inteiro; selecione um campeão para adicionar o
                  ícone ou digite o nome manualmente.
                </span>
              </fieldset>
              <p className="rounded-lg border border-warn/30 bg-warn/10 p-3 text-xs text-warn">
                Foto, bio e pool são uma prévia local e ficam salvas só neste navegador. Não
                aparecem para os outros jogadores até a sincronização oficial do perfil.
              </p>
              <button type="submit" className={button}>
                Salvar perfil
              </button>
            </form>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                saveNick.mutate();
              }}
              className="grid gap-3 border-t border-border pt-4"
            >
              <label className="grid gap-1.5 text-sm">
                Nick
                <input
                  value={currentNick}
                  onChange={(event) =>
                    localOnly ? setLocalNick(event.target.value) : setDraft(event.target.value)
                  }
                  minLength={3}
                  maxLength={32}
                  pattern="[A-Za-z0-9][A-Za-z0-9_.-]{2,31}"
                  required
                  className={field}
                />
              </label>
              <p className="text-xs text-muted-foreground">
                De 3 a 32 letras, números, ponto, hífen ou sublinhado.
              </p>
              <button
                type="submit"
                className={button}
                disabled={saveNick.isPending || (!localOnly && isError)}
              >
                {saveNick.isPending ? "Salvando…" : "Salvar nick"}
              </button>
              {!localOnly && isError && (
                <p role="alert" className="text-sm text-loss">
                  Não foi possível carregar seu nick.
                </p>
              )}
            </form>
          </TabsContent>

          <TabsContent value="account" className="grid gap-3 pt-2">
            {!localOnly && (
              <>
                <div className="rounded-lg border border-border bg-background p-3">
                  <p className="text-xs text-muted-foreground">E-mail da conta</p>
                  <p className="mt-1 break-all text-sm">{email || "Não disponível"}</p>
                </div>
                <button
                  type="button"
                  disabled={reset.isPending || !email}
                  className={button}
                  onClick={() => reset.mutate()}
                >
                  {reset.isPending ? "Enviando…" : "Criar ou recuperar senha"}
                </button>
                <p className="text-xs text-muted-foreground">
                  Se você só usava Google, defina a senha pelo link enviado ao seu e-mail. Não cria
                  outra conta nem muda sua aprovação.
                </p>
              </>
            )}
            {localOnly && (
              <p className="rounded-lg border border-warn/30 bg-warn/10 p-3 text-sm text-warn">
                Conta fictícia de demonstração. Senha e acesso não são alterados por aqui.
              </p>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
