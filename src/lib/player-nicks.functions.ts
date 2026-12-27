import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { photoInputSchema } from "@/lib/scrim-photo";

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
    } catch {
      return { nicks:[], warnings:[], error:"Não foi possível ler os nicks da FPP. Você pode preencher à mão." };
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
    } catch {
      return { draft:null,error:"Não foi possível ler o draft. Os campos continuam disponíveis para preencher à mão." };
    }
  });
