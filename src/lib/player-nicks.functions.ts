import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { photoInputSchema } from "@/lib/scrim-photo";
import { GatewayError } from "@lovable.dev/ai-gateway";

function photoError(error: unknown): string {
  if (error instanceof GatewayError) {
    console.error("scrim-photo", { code: error.code, status: error.httpStatus, ids: error.ids });
    if (error.code === "payment_required") return "A leitura por IA está sem créditos disponíveis. Os campos continuam editáveis.";
    if (error.code === "permission_denied") return "A leitura por IA não está disponível para este projeto no momento. Preencha os campos à mão.";
    if (error.code === "rate_limited") return "Há muitas leituras no momento. Aguarde antes de tentar novamente.";
  } else {
    console.error("scrim-photo", { failure: error instanceof Error ? error.name : "unknown" });
  }
  return "Não foi possível concluir a leitura da imagem. Os campos continuam disponíveis para preencher à mão.";
}

export const readPlayerNicks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(photoInputSchema)
  .handler(async ({ data, context }) => {
    const { data: allowed, error } = await context.supabase.rpc("has_role", { _user_id:context.userId, _role:"moderator" });
    if (error || !allowed) throw new Error("Apenas moderadores podem ler imagens.");
    try {
      const { readScrimPhoto } = await import("@/lib/scrim-photo.server");
      const result = await readScrimPhoto(data.image,data.side,"nicks");
      return { nicks:result.nicks, warnings:result.warnings, error:null };
    } catch (error) {
      return { nicks:[], warnings:[], error:photoError(error) };
    }
  });

export const readScrimDraft = createServerFn({ method:"POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(photoInputSchema)
  .handler(async ({ data, context }) => {
    const { data:allowed,error } = await context.supabase.rpc("has_role",{_user_id:context.userId,_role:"moderator"});
    if (error || !allowed) throw new Error("Apenas moderadores podem ler imagens.");
    try {
      const { readScrimPhoto } = await import("@/lib/scrim-photo.server");
      return { draft:await readScrimPhoto(data.image,data.side,"draft"), error:null };
    } catch (error) {
      return { draft:null,error:photoError(error) };
    }
  });
