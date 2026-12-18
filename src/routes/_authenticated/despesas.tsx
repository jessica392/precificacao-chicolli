import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import { useState } from "react";

import { Chip, ConfirmDelete, EmptyState, Field, NumberCell, PageHeader, TextCell } from "@/components/app/fields";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EXPENSE_CATEGORIES, useAppData, useDb } from "@/lib/data";
import { fmtBRL } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/despesas")({
  validateSearch: (s: Record<string, unknown>): { pendentes?: boolean } =>
    s["pendentes"] === true || s["pendentes"] === "true" ? { pendentes: true } : {},
  head: () => pageHead("Despesas fixas", "Despesas fixas mensais da clínica, por categoria."),
  component: Despesas,
});

const COLS = "md:grid-cols-[4.5rem_minmax(0,2fr)_11rem_10rem_5rem_minmax(0,2fr)_2.75rem]";

function Despesas() {
  const { pendentes } = Route.useSearch();
  const { data, model } = useAppData();
  const db = useDb();
  const [newId, setNewId] = useState<string | null>(null);
  const all = data.fixed_expenses;
  const rows = pendentes ? all.filter((e) => !e.monthly_value) : all;

  async function add() {
    const created = await db.insert("fixed_expenses", { description: "", category: "Outros", monthly_value: 0 });
    if (created) setNewId(created.id);
  }

  return (
    <div>
      <PageHeader
        title="Despesas fixas"
        subtitle={
          <>
            Total por mês: <strong className="font-mono text-base text-primary">{fmtBRL(model.fixedTotal)}</strong>
            {model.pending.expensesZero > 0 && <> · {model.pending.expensesZero} pendente(s)</>}
          </>
        }
      >
        {pendentes ? (
          <Button asChild variant="outline" className="h-11">
            <Link to="/despesas">Ver todas</Link>
          </Button>
        ) : (
          model.pending.expensesZero > 0 && (
            <Button asChild variant="outline" className="h-11">
              <Link to="/despesas" search={{ pendentes: true }}>
                Ver só pendentes
              </Link>
            </Button>
          )
        )}
        <Button className="h-11" onClick={add}>
          <Plus /> Nova despesa
        </Button>
      </PageHeader>

      {rows.length === 0 ? (
        <EmptyState
          title={pendentes ? "Nenhuma despesa pendente" : "Nenhuma despesa cadastrada"}
          hint={pendentes ? "Todas as despesas já têm valor." : "Toque em “Nova despesa” para começar."}
        />
      ) : (
        <div className="space-y-2">
          <div className={cn("hidden gap-2 px-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase md:grid", COLS)}>
            <span>Ordem</span>
            <span>Descrição</span>
            <span>Categoria</span>
            <span className="text-right">Valor mensal</span>
            <span>Revisar</span>
            <span>Observação</span>
            <span />
          </div>
          {rows.map((e) => {
            const idx = all.findIndex((x) => x.id === e.id);
            const prev = all[idx - 1];
            const next = all[idx + 1];
            const isPending = !e.monthly_value;
            return (
              <div
                key={e.id}
                className={cn(
                  "grid grid-cols-2 items-end gap-2 rounded-xl border bg-card p-3 shadow-xs md:items-center",
                  COLS,
                  isPending ? "border-warning/50 bg-warning/5" : "border-border",
                )}
              >
                <div className="order-last col-span-1 flex gap-1 md:order-none">
                  <Button variant="ghost" size="icon" className="h-11 w-8" aria-label="Subir" disabled={!prev || !!pendentes} onClick={() => prev && db.swap("fixed_expenses", e, prev)}>
                    <ArrowUp />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-11 w-8" aria-label="Descer" disabled={!next || !!pendentes} onClick={() => next && db.swap("fixed_expenses", e, next)}>
                    <ArrowDown />
                  </Button>
                </div>
                <Field label="Descrição" className="col-span-2 md:col-span-1">
                  <TextCell label="Descrição" value={e.description} placeholder="Nome da despesa" autoFocus={e.id === newId} onSave={(v) => db.update("fixed_expenses", e.id, { description: v })} />
                </Field>
                <Field label="Categoria">
                  <select aria-label="Categoria" className="cell" value={e.category} onChange={(ev) => db.update("fixed_expenses", e.id, { category: ev.target.value })}>
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                    {!EXPENSE_CATEGORIES.some((c) => c === e.category) && <option>{e.category}</option>}
                  </select>
                </Field>
                <Field label="Valor mensal">
                  <NumberCell label="Valor mensal" prefix="R$" value={e.monthly_value} allowEmpty={false} pending={isPending} onSave={(v) => db.update("fixed_expenses", e.id, { monthly_value: v ?? 0 })} />
                </Field>
                <div className="flex h-11 items-center gap-2">
                  <Checkbox id={`rev-${e.id}`} className="size-6" checked={e.review} onCheckedChange={(c) => db.update("fixed_expenses", e.id, { review: c === true })} />
                  <label htmlFor={`rev-${e.id}`} className="text-sm md:sr-only">
                    Revisar
                  </label>
                  {isPending && <span className="md:hidden"><Chip tone="amber">Pendente</Chip></span>}
                </div>
                <Field label="Observação" className="col-span-2 md:col-span-1">
                  <TextCell label="Observação" value={e.note} placeholder={isPending ? "Pendente: informar o valor" : "Observação"} onSave={(v) => db.update("fixed_expenses", e.id, { note: v })} />
                </Field>
                <div className="order-last col-span-1 flex justify-end md:order-none">
                  <ConfirmDelete title={`Excluir “${e.description || "despesa sem nome"}”?`} onConfirm={() => db.remove("fixed_expenses", e.id)} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
