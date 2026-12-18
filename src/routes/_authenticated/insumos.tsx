import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { ConfirmDelete, EmptyState, Field, NumberCell, PageHeader, TextCell } from "@/components/app/fields";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useAppData, useDb } from "@/lib/data";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

type Search = { q?: string; categoria?: string; semCusto?: boolean };

export const Route = createFileRoute("/_authenticated/insumos")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const out: Search = {};
    const q = s["q"];
    const c = s["categoria"];
    if (typeof q === "string" && q) out.q = q;
    if (typeof c === "string" && c) out.categoria = c;
    if (s["semCusto"] === true || s["semCusto"] === "true") out.semCusto = true;
    return out;
  },
  head: () => pageHead("Insumos", "Catálogo de materiais com custo por unidade de uso."),
  component: Insumos,
});

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const UNITS = ["unidade", "ml", "g", "par", "frasco", "seringa", "caixa"];
const COLS = "md:grid-cols-[minmax(0,2fr)_11rem_7rem_9rem_minmax(0,1fr)_minmax(0,1.5fr)_2.75rem]";

function Insumos() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data, model } = useAppData();
  const db = useDb();
  const [newId, setNewId] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(data.supplies.map((s) => s.category).filter(Boolean))),
    [data.supplies],
  );

  function setSearch(patch: Search) {
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const merged = { ...prev, ...patch };
        const next: Search = {};
        if (merged.q) next.q = merged.q;
        if (merged.categoria) next.categoria = merged.categoria;
        if (merged.semCusto) next.semCusto = true;
        return next;
      },
    });
  }

  const q = norm(search.q ?? "");
  const rows = data.supplies.filter(
    (s) =>
      (s.id === newId ||
        ((!q || norm(`${s.name} ${s.supplier}`).includes(q)) &&
          (!search.categoria || s.category === search.categoria) &&
          (!search.semCusto || s.unit_cost == null || s.unit_cost <= 0))),
  );

  async function add() {
    const created = await db.insert("supplies", {
      name: "",
      category: search.categoria ?? categories[0] ?? "Materiais gerais",
    });
    if (created) setNewId(created.id);
  }

  return (
    <div>
      <PageHeader
        title="Insumos"
        subtitle={
          <>
            {data.supplies.length} materiais · {model.pending.suppliesNoCost} sem custo. Mudar o custo aqui atualiza
            todas as fichas técnicas.
          </>
        }
      >
        <Button className="h-11" onClick={add}>
          <Plus /> Novo insumo
        </Button>
      </PageHeader>

      <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_14rem_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            aria-label="Buscar insumo"
            className="cell pl-9"
            placeholder="Buscar por nome ou fornecedor"
            value={search.q ?? ""}
            onChange={(e) => setSearch({ q: e.target.value })}
          />
        </div>
        <select
          aria-label="Filtrar por categoria"
          className="cell"
          value={search.categoria ?? ""}
          onChange={(e) => setSearch({ categoria: e.target.value })}
        >
          <option value="">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <label className="flex h-11 cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-3 text-sm font-medium">
          <Checkbox className="size-5" checked={!!search.semCusto} onCheckedChange={(c) => setSearch({ semCusto: c === true })} />
          Só sem custo
        </label>
      </div>

      <datalist id="supply-categories">
        {categories.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <datalist id="supply-units">
        {UNITS.map((u) => (
          <option key={u} value={u} />
        ))}
      </datalist>

      {rows.length === 0 ? (
        <EmptyState
          title={data.supplies.length === 0 ? "Nenhum insumo cadastrado" : "Nada encontrado"}
          hint={
            data.supplies.length === 0
              ? "Toque em “Novo insumo” para começar o catálogo."
              : search.semCusto
                ? "Nenhum insumo sem custo com esses filtros. Ótimo sinal!"
                : "Tente outra busca ou limpe os filtros."
          }
        />
      ) : (
        <div className="space-y-2">
          <div className={cn("hidden gap-2 px-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase md:grid", COLS)}>
            <span>Nome</span>
            <span>Categoria</span>
            <span>Unidade</span>
            <span className="text-right">Custo por unidade</span>
            <span>Fornecedor</span>
            <span>Observação</span>
            <span />
          </div>
          {rows.map((s) => {
            const noCost = s.unit_cost == null || s.unit_cost <= 0;
            return (
              <div
                key={s.id}
                className={cn(
                  "grid grid-cols-2 items-end gap-2 rounded-xl border bg-card p-3 shadow-xs md:items-center",
                  COLS,
                  noCost ? "border-warning/50 bg-warning/5" : "border-border",
                )}
              >
                <Field label="Nome" className="col-span-2 md:col-span-1">
                  <TextCell label="Nome" value={s.name} placeholder="Nome do material" autoFocus={s.id === newId} onSave={(v) => db.update("supplies", s.id, { name: v })} />
                </Field>
                <Field label="Categoria" className="col-span-2 md:col-span-1">
                  <TextCell label="Categoria" list="supply-categories" value={s.category} placeholder="Categoria" onSave={(v) => db.update("supplies", s.id, { category: v })} />
                </Field>
                <Field label="Unidade">
                  <TextCell label="Unidade de uso" list="supply-units" value={s.unit} placeholder="unidade" onSave={(v) => db.update("supplies", s.id, { unit: v })} />
                </Field>
                <Field label="Custo por unidade">
                  <NumberCell label="Custo por unidade" prefix="R$" value={s.unit_cost} pending={noCost} placeholder="sem custo" onSave={(v) => db.update("supplies", s.id, { unit_cost: v })} />
                </Field>
                <Field label="Fornecedor" className="col-span-2 md:col-span-1">
                  <TextCell label="Fornecedor" value={s.supplier} placeholder="Fornecedor" onSave={(v) => db.update("supplies", s.id, { supplier: v })} />
                </Field>
                <Field label="Observação" className="col-span-2 md:col-span-1">
                  <TextCell label="Observação" value={s.note} placeholder="Observação" onSave={(v) => db.update("supplies", s.id, { note: v })} />
                </Field>
                <div className="col-span-2 flex justify-end md:col-span-1">
                  <ConfirmDelete
                    title={`Excluir “${s.name || "insumo sem nome"}”?`}
                    description="Ele também sai das fichas técnicas que o usam. Essa ação não pode ser desfeita."
                    onConfirm={() => db.remove("supplies", s.id)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
