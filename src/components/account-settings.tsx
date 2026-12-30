import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { profileNickSchema } from "@/lib/profile-nick";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export const profileQuery = (userId: string) => ({ queryKey: ["account-nick", userId], queryFn: async () => {
  const { data, error } = await supabase.from("profiles").select("nick").eq("user_id", userId).single();
  if (error) throw error;
  return data.nick;
} });
const button = "rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold hover:bg-card-hover disabled:opacity-50";
export function AccountSettings({ userId, email }: { userId: string; email: string }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const client = useQueryClient();
  const { data: nick, isError } = useQuery(profileQuery(userId));
  const save = useMutation({ mutationFn: async () => {
    const value = profileNickSchema.parse(draft ?? nick ?? "");
    const { data, error } = await supabase.from("profiles").update({ nick: value }).eq("user_id", userId).select("nick").single();
    if (error) throw error;
    return data.nick;
  }, onSuccess: async (value) => { setDraft(value); await client.invalidateQueries({ queryKey: ["account-nick", userId] }); await client.invalidateQueries({ queryKey: ["team-people"] }); toast.success("Nick atualizado."); }, onError: () => toast.error("Não foi possível salvar. Use um nick válido e que ainda não esteja em uso.") });
  const reset = useMutation({ mutationFn: async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    if (error) throw error;
  }, onSuccess: () => toast.success("Confira seu e-mail para definir uma nova senha da mesma conta."), onError: () => toast.error("Não foi possível enviar o link. Tente novamente.") });
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><button type="button" className={button}>Minha conta e nick</button></DialogTrigger><DialogContent className="rounded-xl bg-card"><DialogHeader><DialogTitle>Minha conta — FPP NOVA</DialogTitle><DialogDescription>O nick aparece nas listas de pessoas e permite entrar com a senha da mesma conta. Google continua disponível.</DialogDescription></DialogHeader>
    <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}><label className="grid gap-1 text-sm">Nick da conta<input value={draft ?? nick ?? ""} onChange={(e) => setDraft(e.target.value)} minLength={3} maxLength={32} pattern="[A-Za-z0-9][A-Za-z0-9_.-]{2,31}" required className="rounded-lg border border-border bg-background p-3" /></label><p className="text-xs text-muted-foreground">De 3 a 32 letras, números, ponto, hífen ou sublinhado. Maiúsculas e minúsculas representam o mesmo nick.</p><button type="submit" className={button} disabled={save.isPending || isError}>{save.isPending ? "Salvando…" : "Salvar nick"}</button></form>
    {isError && <p role="alert" className="text-sm text-loss">Não foi possível carregar seu nick.</p>}
    <button type="button" disabled={reset.isPending || !email} className={button} onClick={() => reset.mutate()}>{reset.isPending ? "Enviando…" : "Criar ou recuperar senha"}</button><p className="text-xs text-muted-foreground">Se você só usava Google, defina a senha pelo link enviado ao seu e-mail. Não cria outra conta nem muda sua aprovação.</p>
  </DialogContent></Dialog>;
}