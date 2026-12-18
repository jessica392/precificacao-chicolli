import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";

import { Card, ConfirmDelete, EmptyState, Field, NumberCell, PageHeader, TextCell } from "@/components/app/fields";
import { Button } from "@/components/ui/button";
import { useAppData, useDb } from "@/lib/data";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/taxas")({
  head: () => pageHead("Taxas das maquininhas", "Taxas por maquininha e bandeira usadas no simulador de negociação."),
  component: Taxas,
});

const COLS = "md:grid-cols-[minmax(0,1fr)_7.5rem_7.5rem_7.5rem_7.5rem_2.75rem]";
const BANDS = [
  { key: "debit_pct", label: "Débito" },
  { key: "credit_1x_pct", label: "Crédito à vista" },
  { key: "credit_2_6_pct", label: "Parcelado 2 a 6x" },
  { key: "credit_7_12_pct", label: "Parcelado 7 a 12x" },
] as const;

function Taxas() {
  const { data } = useAppData();
  const db = useDb();

  return (
    <div>
      <PageHeader title="Taxas das maquininhas" subtitle="Deixe o campo vazio quando a bandeira não aceitar aquela forma de pagamento.">
        <Button asChild variant="outline" className="h-11">
          <Link to="/negociacao">
            <ArrowLeft /> Voltar ao simulador
          </Link>
        </Button>
        <Button className="h-11" onClick={() => db.insert("card_machines", { name: "Nova maquininha" })}>
          <Plus /> Nova maquininha
        </Button>
      </PageHeader>

      {data.card_machines.length === 0 ? (
        <EmptyState title="Nenhuma maquininha cadastrada" hint="Cadastre a maquininha e as taxas de cada bandeira conforme o contrato." />
      ) : (
        <div className="space-y-4">
          {data.card_machines.map((m) => {
            const rates = data.card_rates.filter((r) => r.machine_id === m.id);
            return (
              <Card key={m.id}>
                <div className="grid gap-3 sm:grid-cols-[14rem_minmax(0,1fr)_auto] sm:items-end">
                  <Field label="Maquininha" always>
                    <TextCell label="Nome da maquininha" value={m.name} className="font-semibold" onSave={(v) => db.update("card_machines", m.id, { name: v })} />
                  </Field>
                  <Field label="Observação" always>
                    <TextCell label="Observação" value={m.note} placeholder="Observação" onSave={(v) => db.update("card_machines", m.id, { note: v })} />
                  </Field>
                  <ConfirmDelete title={`Excluir a maquininha “${m.name}”?`} description="Todas as taxas dela também serão excluídas." onConfirm={() => db.remove("card_machines", m.id)}>
                    <Button variant="outline" className="h-11 text-destructive hover:bg-destructive/10 hover:text-destructive">
                      <Trash2 /> Excluir
                    </Button>
                  </ConfirmDelete>
                </div>

                <div className="mt-4 space-y-2">
                  <div className={cn("hidden gap-2 px-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase md:grid", COLS)}>
                    <span>Bandeira</span>
                    {BANDS.map((b) => (
                      <span key={b.key} className="text-right">
                        {b.label}
                      </span>
                    ))}
                    <span />
                  </div>
                  {rates.map((r) => (
                    <div key={r.id} className={cn("grid grid-cols-2 items-end gap-2 rounded-lg border border-border p-3 md:items-center", COLS)}>
                      <Field label="Bandeira" className="col-span-2 md:col-span-1">
                        <TextCell label="Bandeira" value={r.brand} placeholder="Bandeira" onSave={(v) => db.update("card_rates", r.id, { brand: v })} />
                      </Field>
                      {BANDS.map((b) => (
                        <Field key={b.key} label={b.label}>
                          <NumberCell label={`${b.label} (${r.brand})`} suffix="%" placeholder="não aceita" value={r[b.key]} onSave={(v) => db.update("card_rates", r.id, { [b.key]: v })} />
                        </Field>
                      ))}
                      <div className="col-span-2 flex justify-end md:col-span-1">
                        <ConfirmDelete title={`Excluir a bandeira “${r.brand}”?`} onConfirm={() => db.remove("card_rates", r.id)} />
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" className="h-11 border-dashed" onClick={() => db.insert("card_rates", { machine_id: m.id, brand: "Nova bandeira" })}>
                    <Plus /> Adicionar bandeira
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
