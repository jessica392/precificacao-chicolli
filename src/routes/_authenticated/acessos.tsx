import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Card, ConfirmDelete, PageHeader } from "@/components/app/fields";
import { RouteError, RouteNotFound } from "@/components/app/route-states";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { ADMIN_EMAIL } from "@/lib/data";
import { pageHead } from "@/lib/head";
import { trackSave } from "@/lib/save-status";

const allowedQuery = queryOptions({
  queryKey: ["allowed-emails"],
  queryFn: async () => {
    const { data, error } = await supabase.from("allowed_emails").select("email").order("created_at");
    if (error) throw error;
    return data.map((r) => r.email);
  },
});

export const Route = createFileRoute("/_authenticated/acessos")({
  head: () => pageHead("Acessos", "E-mails liberados para entrar no app."),
  beforeLoad: ({ context }) => {
    if (!context.isAdmin) throw redirect({ to: "/inicio" });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(allowedQuery),
  component: Acessos,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Acessos() {
  const { data: emails } = useSuspenseQuery(allowedQuery);
  const qc = useQueryClient();
  const [email, setEmail] = useState("");

  async function add(e: FormEvent) {
    e.preventDefault();
    const mail = email.trim().toLowerCase();
    if (!mail) return;
    if (emails.includes(mail)) {
      toast.info("Esse e-mail já está liberado.");
      return;
    }
    const { error } = await trackSave(supabase.from("allowed_emails").insert({ email: mail }));
    if (error) {
      toast.error("Não foi possível liberar esse e-mail.");
      return;
    }
    setEmail("");
    await qc.invalidateQueries({ queryKey: allowedQuery.queryKey });
  }

  async function remove(mail: string) {
    const { error } = await trackSave(supabase.from("allowed_emails").delete().eq("email", mail));
    if (error) toast.error("Não foi possível remover esse e-mail.");
    await qc.invalidateQueries({ queryKey: allowedQuery.queryKey });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Acessos" subtitle="Só os e-mails desta lista conseguem entrar no app. Todos veem e editam os mesmos dados." />
      <Card>
        <form onSubmit={add} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
          <input
            type="email"
            required
            aria-label="E-mail para liberar"
            className="cell"
            placeholder="email@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" className="h-11">
            <Plus /> Liberar e-mail
          </Button>
        </form>
        <ul className="mt-4 divide-y divide-border">
          {emails.map((mail) => (
            <li key={mail} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2">
              <span className="truncate font-medium">{mail}</span>
              {mail === ADMIN_EMAIL ? (
                <span className="px-2 text-xs text-muted-foreground">Administradora</span>
              ) : (
                <ConfirmDelete
                  title={`Remover o acesso de ${mail}?`}
                  description="Essa pessoa não conseguirá mais entrar no app."
                  onConfirm={() => remove(mail)}
                />
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
