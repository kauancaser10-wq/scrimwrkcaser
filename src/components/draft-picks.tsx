import { PICK_LANES } from "@/lib/scrims";
import { useState } from "react";
import { Search } from "lucide-react";
import { filterChampions, type PickLane } from "@/lib/wildrift-champions";
import { ChampionPortrait } from "@/components/champion-portrait";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function DraftPicks({
  title,
  values,
  onChange,
}: {
  title: string;
  values: string[];
  onChange: (values: string[]) => void;
}) {
  const [slot, setSlot] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [laneFilter, setLaneFilter] = useState<PickLane | "Todas">("Todas");
  const updateSlot = (index: number, value: string) =>
    onChange(PICK_LANES.map((_, current) => (current === index ? value : (values[current] ?? ""))));
  const matches = filterChampions(query, laneFilter);
  return (
    <fieldset className="mb-3 min-w-0 rounded-lg border border-border p-3">
      <legend className="px-1 text-sm font-semibold text-foreground">{title}</legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {PICK_LANES.map((lane, index) => (
          <div
            key={lane}
            className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-background/50 p-2.5 text-[0.84rem] text-muted-foreground"
          >
            <span className="font-semibold text-side-blue">{lane}</span>
            <button
              type="button"
              aria-label={`Escolher campeão — ${title} — ${lane}`}
              onClick={() => {
                setSlot(index);
                setQuery("");
                setLaneFilter("Todas");
              }}
              className="flex min-h-20 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg bg-card p-2 text-foreground transition-colors hover:bg-card-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              {values[index] ? (
                <ChampionPortrait name={values[index] ?? ""} size={56} />
              ) : (
                <Search className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
              )}
              <span className="text-xs">{values[index] || "Escolher campeão"}</span>
            </button>
            <input
              type="text"
              aria-label={`${title} — ${lane}`}
              placeholder="Campeão"
              value={values[index] ?? ""}
              onChange={(event) => updateSlot(index, event.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-[0.92rem] text-foreground placeholder:text-muted-foreground/60 focus:outline-hidden focus:ring-1 focus:ring-ring"
            />
          </div>
        ))}
      </div>
      <Dialog
        open={slot !== null}
        onOpenChange={(open) => {
          if (!open) setSlot(null);
        }}
      >
        <DialogContent className="flex max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl flex-col rounded-xl border-border bg-card p-4 sm:p-6">
          <DialogHeader className="pr-6 text-left">
            <DialogTitle>
              Escolher campeão — {title} — {slot === null ? "" : PICK_LANES[slot]}
            </DialogTitle>
            <DialogDescription>
              Todos os campeões aparecem primeiro. Filtre pela rota se quiser.
            </DialogDescription>
          </DialogHeader>
          <input
            type="search"
            aria-label="Pesquisar campeão"
            placeholder="Pesquisar campeão…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-ring"
          />
          <div role="group" aria-label="Filtrar por rota" className="flex flex-wrap gap-2">
            {(["Todas", ...PICK_LANES] as const).map((lane) => (
              <button
                type="button"
                key={lane}
                aria-pressed={laneFilter === lane}
                onClick={() => setLaneFilter(lane)}
                className={`cursor-pointer rounded-lg border border-border px-3 py-2 text-xs font-semibold ${laneFilter === lane ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:bg-card-hover"}`}
              >
                {lane}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{matches.length} campeões encontrados</p>
          <div className="grid min-h-0 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-5 lg:grid-cols-6">
            {matches.map((champion) => (
              <button
                type="button"
                key={champion.name}
                aria-label={`Selecionar ${champion.name}`}
                onClick={() => {
                  if (slot !== null) updateSlot(slot, champion.name);
                  setSlot(null);
                }}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-border bg-background p-2 transition-colors hover:border-primary hover:bg-card-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChampionPortrait name={champion.name} size={64} />
                <span className="text-center text-xs font-semibold">{champion.name}</span>
              </button>
            ))}
          </div>
          {!matches.length && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Nenhum campeão encontrado. Tente outra pesquisa ou selecione Todas.
            </p>
          )}
          <p className="text-[0.65rem] text-muted-foreground">
            Retratos: Riot Games · Rotas sugeridas: catálogo comunitário. Você também pode digitar o
            nome no campo.
          </p>
        </DialogContent>
      </Dialog>
    </fieldset>
  );
}
