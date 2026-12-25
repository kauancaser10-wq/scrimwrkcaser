import { PICK_LANES } from "@/lib/scrims";

export function DraftPicks({ title, values, onChange }: {
  title: string;
  values: string[];
  onChange: (values: string[]) => void;
}) {
  return (
    <fieldset className="mb-3 min-w-0 rounded-lg border border-border p-3">
      <legend className="px-1 text-sm font-semibold text-foreground">{title}</legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {PICK_LANES.map((lane, index) => (
          <label key={lane} className="flex min-w-0 flex-col gap-1.5 text-[0.84rem] text-muted-foreground">
            {lane}
            <input
              type="text"
              aria-label={`${title} — ${lane}`}
              placeholder="Campeão"
              value={values[index] ?? ""}
              onChange={(event) => onChange(PICK_LANES.map((_, slot) => slot === index ? event.target.value : (values[slot] ?? "")))}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-[0.92rem] text-foreground placeholder:text-muted-foreground/60 focus:outline-hidden focus:ring-1 focus:ring-ring"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}