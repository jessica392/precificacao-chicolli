import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Copy, Plus, Trash2 } from "lucide-react";

import { Card, ConfirmDelete, EmptyState, Field, NumberCell, PageHeader, TextCell } from "@/components/app/fields";
import { SupplyPicker } from "@/components/app/supply-picker";
import { Button } from "@/components/ui/button";
import { useAppData, useDb } from "@/lib/data";
import { fmtBRL } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/fichas")({
  validateSearch: (s: Record<string, unknown>): { ficha?: string } => {
    const f = s["ficha"];
    return typeof f === "string" && f ? { ficha: f } : {};
  },
  head: () => pageHead("Fichas técnicas", "Insumos e quantidades usados em cada procedimento."),
  component: Fichas,
});

const COLS = "md:grid-cols-[minmax(0,1fr)_8rem_9rem_9rem_2.75rem]";

function Fichas() {
  const { ficha } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data, model } = useAppData();
  const db = useDb();
  const sheets = data.tech_sheets;
  const current = sheets.find((s) => s.id === ficha) ?? sheets[0];
  const select = (id: string) => void navigate({ to: ".", search: { ficha: id }, replace: true });

  async function create() {
    const created = await db.insert("tech_sheets", { name: "Nova ficha" });
    if (created) select(created.id);
  }

  async function duplicate() {
    if (!current) return;
    const created = await db.insert("tech_sheets", { name: `${current.name} (cópia)`, sheet_date: current.sheet_date });
    if (!created) return;
    await db.insertMany(
      "tech_sheet_items",
      data.tech_sheet_items
        .filter((i) => i.sheet_id === current.id)
        .map((i) => ({ sheet_id: created.id, supply_id: i.supply_id, quantity: i.quantity })),
    );
    select(created.id);
  }

  if (!current) {
    return (
      <div>
        <PageHeader title="Fichas técnicas" />
        <EmptyState title="Nenhuma ficha técnica ainda" hint="Crie uma ficha para cada procedimento, com os insumos usados em um atendimento.">
          <Button className="h-11" onClick={create}>
            <Plus /> Nova ficha
          </Button>
        </EmptyState>
      </div>
    );
  }

  const items = data.tech_sheet_items.filter((i) => i.sheet_id === current.id);
  const cost = model.sheetCosts.get(current.id);
  const missing = Array.from(new Set(cost?.missing ?? []));

  return (
    <div>
      <PageHeader title="Fichas técnicas" subtitle="Uma ficha por procedimento: o que é gasto em cada atendimento.">
        <Button className="h-11" onClick={create}>
          <Plus /> Nova ficha
        </Button>
      </PageHeader>

      <div className="scrollbar-none -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {sheets.map((s) => {
          const active = s.id === current.id;
          const c = model.sheetCosts.get(s.id);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => select(s.id)}
              aria-pressed={active}
              className={cn(
                "shrink-0 rounded-xl border px-4 py-2 text-left transition-colors",
                active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50",
              )}
            >
              <span className="block max-w-56 truncate text-sm font-semibold">{s.name || "(sem nome)"}</span>
              <span className={cn("flex items-center gap-1 font-mono text-xs", active ? "text-primary-foreground/80" : "text-muted-foreground")}>
                {fmtBRL(c?.total ?? 0)}
                {(c?.missing.length ?? 0) > 0 && <AlertTriangle className={cn("size-3", active ? "text-gold" : "text-warning")} />}
              </span>
            </button>
          );
        })}
      </div>

      <Card>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem_auto] sm:items-end">
          <Field label="Nome do procedimento" always>
            <TextCell label="Nome da ficha" value={current.name} placeholder="Nome do procedimento" className="font-semibold" onSave={(v) => db.update("tech_sheets", current.id, { name: v })} />
          </Field>
          <Field label="Data" always>
            <input
              type="date"
              aria-label="Data da ficha"
              className="cell"
              value={current.sheet_date}
              onChange={(e) => e.target.value && db.update("tech_sheets", current.id, { sheet_date: e.target.value })}
            />
          </Field>
          <div className="flex gap-2">
            <Button variant="outline" className="h-11 flex-1" onClick={duplicate}>
              <Copy /> Duplicar
            </Button>
            <ConfirmDelete
              title={`Excluir a ficha “${current.name}”?`}
              description="Os procedimentos ligados a ela ficam sem ficha técnica. Essa ação não pode ser desfeita."
              onConfirm={async () => {
                await db.remove("tech_sheets", current.id);
                void navigate({ to: ".", search: {}, replace: true });
              }}
            >
              <Button variant="outline" className="h-11 flex-1 text-destructive hover:bg-destructive/10 hover:text-destructive">
                <Trash2 /> Excluir
              </Button>
            </ConfirmDelete>
          </div>
        </div>

        {missing.length > 0 && (
          <div role="alert" className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" />
            <div className="min-w-0">
              <p className="font-semibold text-warning">Esta ficha usa insumo sem custo — o total está incompleto.</p>
              <p className="mt-0.5 text-muted-foreground">Falta o custo de: {missing.join(", ")}.</p>
              <Link to="/insumos" search={{ semCusto: true }} className="mt-1 inline-block font-semibold text-primary underline underline-offset-4">
                Preencher custos dos insumos
              </Link>
            </div>
          </div>
        )}

        <div className="mt-5 space-y-2">
          {items.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
              Esta ficha ainda não tem insumos. Use o botão abaixo para adicionar.
            </p>
          ) : (
            <div className={cn("hidden gap-2 px-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase md:grid", COLS)}>
              <span>Insumo</span>
              <span className="text-right">Quantidade</span>
              <span className="text-right">Custo unitário</span>
              <span className="text-right">Custo da linha</span>
              <span />
            </div>
          )}
          {items.map((it) => {
            const s = model.supplyById.get(it.supply_id);
            const noCost = !s || s.unit_cost == null || s.unit_cost <= 0;
            return (
              <div
                key={it.id}
                className={cn(
                  "grid grid-cols-[minmax(0,1fr)_2.75rem] items-center gap-2 rounded-lg border p-3",
                  COLS,
                  noCost ? "border-warning/50 bg-warning/5" : "border-border",
                )}
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{s?.name ?? "Insumo removido"}</p>
                  <p className="text-xs text-muted-foreground">por {s?.unit ?? "unidade"}</p>
                </div>
                <div className="col-start-2 row-start-1 md:order-last md:col-start-auto md:row-start-auto">
                  <ConfirmDelete title={`Tirar “${s?.name ?? "insumo"}” desta ficha?`} description="O insumo continua no catálogo." onConfirm={() => db.remove("tech_sheet_items", it.id)} />
                </div>
                <div className="col-span-2 grid grid-cols-3 items-end gap-2 md:col-span-3 md:grid-cols-[8rem_9rem_9rem] md:items-center">
                  <Field label="Quantidade">
                    <NumberCell label="Quantidade" value={it.quantity} decimals={0} maxDecimals={3} allowEmpty={false} onSave={(v) => db.update("tech_sheet_items", it.id, { quantity: v ?? 0 })} />
                  </Field>
                  <Field label="Custo unit.">
                    <p className="flex h-11 items-center justify-end font-mono text-sm text-muted-foreground">
                      {noCost ? <span className="font-sans font-semibold text-warning">sem custo</span> : fmtBRL(s.unit_cost)}
                    </p>
                  </Field>
                  <Field label="Custo linha">
                    <p className="flex h-11 items-center justify-end font-mono text-sm font-semibold">
                      {noCost ? "—" : fmtBRL((s.unit_cost ?? 0) * it.quantity)}
                    </p>
                  </Field>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SupplyPicker
            supplies={data.supplies}
            onPick={(id) => db.insert("tech_sheet_items", { sheet_id: current.id, supply_id: id, quantity: 1 })}
          />
          <div className="rounded-lg bg-primary px-4 py-3 text-primary-foreground sm:text-right">
            <p className="text-xs font-semibold tracking-wide text-gold uppercase">Custo de insumos por atendimento</p>
            <p className="font-mono text-2xl font-semibold">{fmtBRL(cost?.total ?? 0)}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
