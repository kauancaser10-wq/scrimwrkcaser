import { Palette } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import {
  applySiteColor,
  readSiteColor,
  SITE_COLOR_KEY,
  SITE_COLORS,
  type SiteColorId,
} from "@/lib/site-colors";
import { cn } from "@/lib/utils";

export function SiteColorSettings() {
  const [selected, setSelected] = useState<SiteColorId>(() => readSiteColor());

  function chooseColor(id: SiteColorId) {
    try {
      localStorage.setItem(SITE_COLOR_KEY, id);
    } catch {
      toast.error("Não foi possível salvar a cor neste navegador.");
      return;
    }
    applySiteColor(id);
    setSelected(id);
    const color = SITE_COLORS.find((entry) => entry.id === id);
    toast.success(`Cor do site alterada para ${color?.name ?? "a selecionada"}.`);
  }

  return (
    <section aria-labelledby="site-color-title" className="grid gap-3">
      <div>
        <h3 id="site-color-title" className="flex items-center gap-2 text-sm font-semibold">
          <Palette className="h-4 w-4 text-primary" aria-hidden="true" />
          Cores do site
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Cada tema muda botões, foco, destaques, fundos, cartões e bordas. Vitória, derrota e
          alertas mantêm suas cores para continuar fáceis de reconhecer.
        </p>
      </div>
      <div role="group" aria-label="Escolher cor do site" className="grid gap-2">
        {SITE_COLORS.map((color) => (
          <button
            key={color.id}
            type="button"
            aria-pressed={selected === color.id}
            onClick={() => chooseColor(color.id)}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-card-hover",
              selected === color.id
                ? "border-primary bg-primary/10"
                : "border-border bg-background",
            )}
          >
            <span
              aria-hidden="true"
              className="flex shrink-0 gap-0.5 overflow-hidden rounded-full ring-2 ring-background"
            >
              {[color.primary, color.background, color.card, color.sideBlue].map(
                (swatch, index) => (
                  <span
                    key={`${color.id}-${index}`}
                    className="h-7 w-2"
                    style={{ backgroundColor: swatch }}
                  />
                ),
              )}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">
                {color.name}
                {color.id === "blue" && (
                  <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                    (cor atual)
                  </span>
                )}
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {color.description} · cor também em foco, cartões e bordas
              </span>
            </span>
            {selected === color.id && (
              <span className="ml-auto text-xs font-semibold text-primary">Ativa</span>
            )}
          </button>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">A preferência fica salva neste navegador.</p>
    </section>
  );
}
