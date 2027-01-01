import { useState, type FormEvent } from "react";
import { HeartHandshake, MessageCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { SUGGESTIONS_KEY, WHATSAPP_KEY, type Suggestion } from "@/lib/team-lobby";
import { cn } from "@/lib/utils";

const field =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-ring";
const button =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold transition-colors hover:bg-card-hover";

export function TeamChannels({ nick, compact = false }: { nick: string; compact?: boolean }) {
  const [suggestion, setSuggestion] = useState("");
  const [whatsapp, setWhatsapp] = useState(() => localStorage.getItem(WHATSAPP_KEY) ?? "");
  const [suggestionCount, setSuggestionCount] = useState(() => {
    try {
      return (JSON.parse(localStorage.getItem(SUGGESTIONS_KEY) ?? "[]") as Suggestion[]).length;
    } catch {
      return 0;
    }
  });

  function submitSuggestion(event: FormEvent) {
    event.preventDefault();
    const text = suggestion.trim();
    if (text.length < 3) {
      toast.error("Escreva sua sugestão antes de enviar.");
      return;
    }
    const item: Suggestion = {
      id: crypto.randomUUID(),
      text,
      author: nick,
      createdAt: new Date().toISOString(),
    };
    let previous: Suggestion[] = [];
    try {
      previous = JSON.parse(localStorage.getItem(SUGGESTIONS_KEY) ?? "[]") as Suggestion[];
    } catch {
      toast.error("Não foi possível carregar as sugestões salvas neste aparelho.");
      return;
    }
    const next = [item, ...previous];
    localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify(next));
    setSuggestionCount(next.length);
    setSuggestion("");
    toast.success("Sugestão salva neste aparelho.");
  }

  function saveWhatsapp() {
    const digits = whatsapp.replace(/\D/g, "");
    if (digits.length < 10) {
      toast.error("Informe o número com DDD.");
      return;
    }
    localStorage.setItem(WHATSAPP_KEY, digits);
    setWhatsapp(digits);
    toast.success("Número do WhatsApp salvo neste aparelho.");
  }

  const cardClass = cn("rounded-xl border border-border bg-background p-3.5", compact && "text-sm");

  return (
    <div className={cn("grid gap-3", compact ? "grid-cols-1" : "md:grid-cols-3")}>
      <article className={cardClass}>
        <div className="flex items-center gap-2 font-semibold">
          <MessageCircle className="h-4 w-4 text-win" aria-hidden="true" />
          Suporte
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Configure o WhatsApp de contato do projeto.
        </p>
        <div className="mt-2 grid gap-2">
          <input
            value={whatsapp}
            onChange={(event) => setWhatsapp(event.target.value)}
            className={field}
            inputMode="tel"
            placeholder="Número com DDD"
            aria-label="WhatsApp do suporte"
          />
          <div className="flex gap-2">
            <button type="button" className={cn(button, "flex-1")} onClick={saveWhatsapp}>
              Salvar
            </button>
            {whatsapp && (
              <a
                className={cn(button, "flex-1")}
                href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
              >
                Abrir WhatsApp
              </a>
            )}
          </div>
        </div>
      </article>

      <article className={cardClass}>
        <div className="flex items-center gap-2 font-semibold">
          <Sparkles className="h-4 w-4 text-side-blue" aria-hidden="true" />
          Sugestões
        </div>
        <form onSubmit={submitSuggestion} className="mt-2 grid gap-2">
          <textarea
            value={suggestion}
            onChange={(event) => setSuggestion(event.target.value)}
            className={cn(field, "min-h-20 resize-y")}
            placeholder="O que podemos melhorar?"
            maxLength={280}
            aria-label="Sua sugestão"
          />
          <button type="submit" className={cn(button, "w-full")}>
            Enviar sugestão
          </button>
        </form>
        {suggestionCount > 0 && (
          <p className="mt-2 text-xs text-muted-foreground">
            {suggestionCount} sugestão(ões) salva(s) neste aparelho.
          </p>
        )}
      </article>

      <article className={cardClass}>
        <div className="flex items-center gap-2 font-semibold">
          <HeartHandshake className="h-4 w-4 text-loss" aria-hidden="true" />
          Apoie o projeto
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          O canal de apoio ficará disponível quando o PIX for configurado.
        </p>
        <button
          type="button"
          disabled
          className={cn(button, "mt-2 w-full cursor-not-allowed opacity-60")}
        >
          PIX em breve
        </button>
      </article>
    </div>
  );
}
