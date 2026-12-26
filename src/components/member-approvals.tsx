import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const button = "cursor-pointer rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold hover:bg-card-hover disabled:opacity-50";
const requestKey = ["pending-team-members"];
async function pendingRequests() {
  const rows: Tables<"team_access_requests">[] = [];
  for (;;) {
    const { data, error } = await supabase.from("team_access_requests").select("*").is("approved_at",null).order("requested_at").order("user_id").range(rows.length,rows.length+999);
    if (error) throw error;
    if (!data.length) return rows;
    rows.push(...data);
  }
}
export function MemberApprovals() {
  const [open,setOpen] = useState(false);
  const client = useQueryClient();
  const { data, isPending, isError, refetch, isFetching } = useQuery({queryKey:requestKey,queryFn:pendingRequests,enabled:open});
  const approve = useMutation({ mutationFn: async (id: string) => {
    const { data: approved, error } = await supabase.rpc("approve_team_member", { request_user_id:id });
    if (error || !approved) throw new Error("approval failed");
  }, onSuccess: async () => { await client.invalidateQueries({ queryKey:requestKey }); toast.success("Membro aprovado! A pessoa já pode atualizar a página e entrar."); }, onError: () => toast.error("Não foi possível aprovar. Atualize a lista e tente novamente.") });
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><button type="button" className={button}>Aprovar pessoas</button></DialogTrigger><DialogContent className="max-h-[90dvh] overflow-y-auto rounded-xl bg-card"><DialogHeader><DialogTitle>Aprovar pessoas — FPP NOVA</DialogTitle><DialogDescription>Novas contas aguardam aqui. Aprovar libera acesso de membro, somente leitura; não libera moderação.</DialogDescription></DialogHeader>
    <button type="button" className={button} disabled={isFetching} onClick={() => refetch()}>Atualizar pedidos</button>
    {isPending ? <p className="text-sm text-muted-foreground">Carregando pedidos…</p> : isError ? <p role="alert" className="text-sm text-loss">Não foi possível carregar os pedidos. Tente atualizar.</p> : data?.length ? <ul className="grid gap-3">{data.map((request) => <li key={request.user_id} className="grid min-w-0 gap-3 rounded-xl border border-border bg-background p-3"><div className="min-w-0"><p className="break-all text-sm font-semibold">{request.email}</p><p className="mt-1 text-xs text-muted-foreground">Solicitado em {new Date(request.requested_at).toLocaleString("pt-BR")}</p></div><button type="button" className={button} aria-label={`Aprovar ${request.email}`} disabled={approve.isPending} onClick={() => approve.mutate(request.user_id)}>{approve.isPending && approve.variables===request.user_id ? "Aprovando…" : "Aprovar como membro"}</button></li>)}</ul> : <p className="rounded-lg border border-border p-3 text-sm text-muted-foreground">Nenhum pedido pendente.</p>}
  </DialogContent></Dialog>;
}
