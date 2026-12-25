import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { validInviteFormat } from "@/lib/team-meta";
import { toast } from "sonner";

const button = "cursor-pointer rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold disabled:opacity-50";
const field = "min-w-0 rounded-lg border border-border bg-background p-2 text-sm";
export function ModeratorInvite({ isModerator }: { isModerator: boolean }) {
  const [code, setCode] = useState("");
  const [generated,setGenerated] = useState("");
  const router = useRouter();
  const client = useQueryClient();
  async function refreshAccess() { await client.invalidateQueries(); await router.invalidate(); }
  const generate = useMutation({ mutationFn: async () => {
    const { data, error } = await supabase.rpc("generate_moderator_invite");
    if (error) throw error;
    return data;
  }, onSuccess: async (value) => { setGenerated(value); setCode(""); await refreshAccess(); }, onError: () => toast.error("Não foi possível gerar o código.") });
  const configure = useMutation({ mutationFn: async () => {
    if (!validInviteFormat(code)) throw new Error("invalid");
    const { error } = await supabase.rpc("set_moderator_code",{new_code:code.trim()});
    if (error) throw error;
  }, onSuccess: async () => { setCode(""); setGenerated(""); await refreshAccess(); toast.success("Código alterado. Acessos temporários anteriores foram invalidados."); }, onError: () => toast.error("Use de 12 a 128 caracteres. Não foi possível alterar o código.") });
  const redeem = useMutation({ mutationFn: async () => {
    if (!validInviteFormat(code)) throw new Error("invalid");
    const { data, error } = await supabase.rpc("redeem_moderator_invite", { invite_code: code.trim() });
    if (error || !data) throw new Error("invalid");
  }, onSuccess: async () => {
    setCode(""); await refreshAccess(); toast.success("Moderação liberada nesta entrada!");
  }, onError: () => toast.error("Código inválido. Peça o código atual ao moderador.") });
  return <section className="mt-5 grid gap-3 rounded-xl border border-border bg-card p-4" aria-label="Convite de moderador">
    <h2 className="text-sm font-semibold">{isModerator ? "Código de moderador" : "Tenho código de moderador"}</h2>
    <p className="text-xs text-muted-foreground">{isModerator ? "O mesmo código vale até ser trocado. Ao trocar, as outras contas voltam a membro. Compartilhe somente em particular com quem pode alterar todas as scrims." : "Opcional: sem código você é membro. Com ele, libera moderação nesta entrada. Ao sair e entrar de novo, use o código novamente."}</p>
    {isModerator ? <><form onSubmit={(e) => { e.preventDefault(); configure.mutate(); }} className="grid gap-2"><label className="grid gap-2 text-xs">Novo código — mínimo de 12 caracteres<input type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={code} onChange={(e) => setCode(e.target.value)} className={field} /></label><button type="submit" className={button} disabled={configure.isPending || generate.isPending}>Salvar código</button></form><button className={button} disabled={generate.isPending || configure.isPending} onClick={() => generate.mutate()}>{generate.isPending ? "Gerando…" : "Gerar código forte"}</button>{generated && <div className="grid gap-2"><label className="grid gap-2 text-xs">Código gerado — copie e envie em particular<input type="password" autoComplete="off" readOnly value={generated} onFocus={(e) => e.target.select()} className={field} /></label><button className={button} onClick={async () => { try { await navigator.clipboard.writeText(generated); toast.success("Código copiado."); } catch { toast.error("Selecione o código e copie manualmente."); } }}>Copiar código</button></div>}</> : <form onSubmit={(e) => { e.preventDefault(); redeem.mutate(); }} className="grid gap-2"><label className="grid gap-2 text-xs">Código de moderador<input type="password" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} className={field} /></label><button type="submit" className={button} disabled={redeem.isPending || !code.trim()}>{redeem.isPending ? "Conferindo…" : "Usar código"}</button></form>}
  </section>;
}
