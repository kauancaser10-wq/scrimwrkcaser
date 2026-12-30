import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const button = "cursor-pointer rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold hover:bg-card-hover disabled:opacity-50";
async function peoplePage(pending: boolean, offset: number) {
  const { data, error } = await supabase.rpc("team_people_page", { pending_only: pending, page_offset: offset });
  if (error) throw error;
  return data;
}
export function MemberApprovals() { return <TeamPeople pending />; }
export function TeamPeople({ pending = false }: { pending?: boolean }) {
  const [open,setOpen] = useState(false);
  const [offset,setOffset] = useState(0);
  const client = useQueryClient();
  const { data, isPending, isError, refetch, isFetching } = useQuery({queryKey:["team-people",pending,offset],queryFn:()=>peoplePage(pending,offset),enabled:open});
  const approve = useMutation({ mutationFn: async (id: string) => {
    const { data: approved, error } = await supabase.rpc("approve_team_member", { request_user_id:id });
    if (error || !approved) throw new Error("approval failed");
  }, onSuccess: async () => { await client.invalidateQueries({ queryKey:["team-people"] }); toast.success("Membro aprovado! A pessoa já pode atualizar a página e entrar."); }, onError: () => toast.error("Não foi possível aprovar. Atualize a lista e tente novamente.") });
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><button type="button" className={button}>{pending ? "Aprovar pessoas" : "Pessoas e nicks"}</button></DialogTrigger><DialogContent className="max-h-[90dvh] overflow-y-auto rounded-xl bg-card"><DialogHeader><DialogTitle>{pending ? "Aprovar pessoas — FPP NOVA" : "Pessoas e nicks — FPP NOVA"}</DialogTitle><DialogDescription>Esta lista mostra somente nicks, sem e-mails ou senhas. Aprovar libera acesso de membro, somente leitura; não libera moderação. Não é um registro de horários de login.</DialogDescription></DialogHeader>
    <button type="button" className={button} disabled={isFetching} onClick={() => refetch()}>Atualizar pedidos</button>
    {isPending ? <p className="text-sm text-muted-foreground">Carregando pessoas…</p> : isError ? <p role="alert" className="text-sm text-loss">Não foi possível carregar as pessoas. Tente atualizar.</p> : data?.length ? <ul className="grid gap-3">{data.map((request) => <li key={request.user_id} className="grid min-w-0 gap-3 rounded-xl border border-border bg-background p-3"><div className="min-w-0"><p className="break-all text-sm font-semibold">{request.nick}</p><p className="mt-1 text-xs text-muted-foreground">{request.approved ? "Acesso liberado" : "Aguardando aprovação"}{request.requested_at ? ` · Solicitado em ${new Date(request.requested_at).toLocaleString("pt-BR")}` : ""}</p></div>{!request.approved && request.requested_at && <button type="button" className={button} aria-label={`Aprovar ${request.nick}`} disabled={approve.isPending} onClick={() => approve.mutate(request.user_id)}>{approve.isPending && approve.variables===request.user_id ? "Aprovando…" : "Aprovar como membro"}</button>}</li>)}</ul> : <p className="rounded-lg border border-border p-3 text-sm text-muted-foreground">{pending ? "Nenhum pedido pendente." : "Nenhuma pessoa nesta página."}</p>}
    <div className="flex justify-between gap-2"><button type="button" className={button} disabled={offset===0 || isFetching} onClick={() => setOffset(Math.max(0,offset-100))}>Página anterior</button><button type="button" className={button} disabled={!data || data.length<100 || isFetching} onClick={() => setOffset(offset+100)}>Próxima página</button></div>
  </DialogContent></Dialog>;
}
