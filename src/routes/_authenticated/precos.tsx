import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Download, Plus } from "lucide-react";
import { useState } from "react";

import { Card, Chip, ConfirmDelete, EmptyState, Field, NumberCell, PageHeader, Stat, TextCell } from "@/components/app/fields";
import { Button } from "@/components/ui/button";
import { useAppData, useDb } from "@/lib/data";
import { fmtBRL, fmtNum, fmtPct } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { STATUS_LABEL, type PriceStatus } from "@/lib/pricing";

export const Route = createFileRoute("/_authenticated/precos")({
  head: () => pageHead("Preços", "Preço mínimo, preço ideal e margem de cada procedimento."),
  component: Precos,
});

const TONE: Record<PriceStatus, "gray" | "red" | "amber" | "green"> = {
  definir: "gray",
  sem_parametros: "gray",
  abaixo_minimo: "red",
  abaixo_ideal: "amber",
  saudavel: "green",
};

function Result({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className={strong ? "font-mono text-lg font-semibold text-primary" : "font-mono text-base"}>{value}</p>
    </div>
  );
}

function Precos() {
  const { data, model } = useAppData();
  const db = useDb();
  const [newId, setNewId] = useState<string | null>(null);

  async function add() {
    const created = await db.insert("procedures", { name: "", chair_hours: 1 });
    if (created) setNewId(created.id);
  }

  function exportCsv() {
    const sheetName = new Map(data.tech_sheets.map((s) => [s.id, s.name]));
    const n = (v: number | null) => (v == null ? "" : fmtNum(v, 2));
    const head = ["Procedimento", "Preço atual", "Horas de cadeira", "Ficha técnica", "Insumos", "Hora clínica", "Base", "Preço mínimo", "Preço ideal", "Margem atual (%)", "Lucro por hora", "Situação"];
    const lines = model.procedures.map(({ proc, supplyCost, calc }) => [
      proc.name,
      n(proc.current_price),
      n(proc.chair_hours),
      proc.sheet_id ? (sheetName.get(proc.sheet_id) ?? "") : "Digitado à mão",
      n(supplyCost),
      n(model.hourCost),
      n(calc.base),
      n(calc.min),
      n(calc.ideal),
      calc.marginNow == null ? "" : fmtNum(calc.marginNow * 100, 1),
      n(calc.profitPerHour),
      STATUS_LABEL[calc.status],
    ]);
    const csv = [head, ...lines].map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "precos-instituto-chicolli.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div>
      <PageHeader title="Preços" subtitle="Informe o preço de hoje e veja se ele cobre os custos e a margem desejada.">
        <Button variant="outline" className="h-11" onClick={exportCsv} disabled={model.procedures.length === 0}>
          <Download /> Exportar para Excel (CSV)
        </Button>
        <Button className="h-11" onClick={add}>
          <Plus /> Novo procedimento
        </Button>
      </PageHeader>

      <Card className="mb-4">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat label="Hora clínica" value={fmtBRL(model.hourCost)} />
          <Stat label="Deduções" value={fmtPct(model.deductions)} />
          <Stat label="Margem-alvo" value={fmtPct(model.targetMargin)} />
          <Stat label="Despesas fixas/mês" value={fmtBRL(model.fixedTotal)} />
        </div>
        {model.hourCost == null && (
          <p className="mt-3 flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-sm text-warning">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>
              Para calcular os preços, preencha as horas de cadeira por mês em{" "}
              <Link to="/parametros" className="font-semibold underline underline-offset-4">
                Parâmetros
              </Link>
              .
            </span>
          </p>
        )}
      </Card>

      {model.procedures.length === 0 ? (
        <EmptyState title="Nenhum procedimento ainda" hint="Toque em “Novo procedimento” para começar a tabela de preços." />
      ) : (
        <div className="space-y-3">
          {model.procedures.map(({ proc, source, supplyCost, missing, calc }) => (
            <Card key={proc.id}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                <TextCell label="Nome do procedimento" value={proc.name} placeholder="Nome do procedimento" className="font-semibold" autoFocus={proc.id === newId} onSave={(v) => db.update("procedures", proc.id, { name: v })} />
                <ConfirmDelete title={`Excluir “${proc.name || "procedimento sem nome"}”?`} onConfirm={() => db.remove("procedures", proc.id)} />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-[10rem_8rem_minmax(0,1fr)_10rem]">
                <Field label="Preço atual" always>
                  <NumberCell label="Preço atual" prefix="R$" value={proc.current_price} placeholder="definir" pending={calc.status === "definir"} onSave={(v) => db.update("procedures", proc.id, { current_price: v })} />
                </Field>
                <Field label="Horas de cadeira" always>
                  <NumberCell label="Horas de cadeira" suffix="h" decimals={0} maxDecimals={2} allowEmpty={false} value={proc.chair_hours} onSave={(v) => db.update("procedures", proc.id, { chair_hours: v ?? 0 })} />
                </Field>
                <Field label="Ficha técnica" always className="col-span-2 lg:col-span-1">
                  <select
                    aria-label="Ficha técnica"
                    className="cell"
                    value={proc.sheet_id ?? ""}
                    onChange={(e) => db.update("procedures", proc.id, { sheet_id: e.target.value || null })}
                  >
                    <option value="">Sem ficha (digitar insumos à mão)</option>
                    {data.tech_sheets.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Insumos" always className="col-span-2 lg:col-span-1">
                  {source === "ficha" ? (
                    <p className="flex h-11 items-center justify-end gap-2 rounded-md bg-muted px-3 font-mono">
                      {missing.length > 0 && <AlertTriangle className="size-4 text-warning" aria-label="Ficha com insumo sem custo" />}
                      {fmtBRL(supplyCost)}
                    </p>
                  ) : (
                    <NumberCell label="Custo de insumos digitado" prefix="R$" value={proc.manual_supply_cost} pending={source === "nenhum"} onSave={(v) => db.update("procedures", proc.id, { manual_supply_cost: v })} />
                  )}
                </Field>
              </div>
              {missing.length > 0 && (
                <p className="mt-2 text-xs text-warning">
                  A ficha tem {missing.length} insumo(s) sem custo; o valor de insumos está incompleto.{" "}
                  <Link to="/fichas" search={proc.sheet_id ? { ficha: proc.sheet_id } : {}} className="font-semibold underline underline-offset-4">
                    Abrir ficha
                  </Link>
                </p>
              )}

              <div className="mt-4 grid grid-cols-2 items-end gap-x-4 gap-y-3 border-t border-border pt-3 sm:grid-cols-3 lg:grid-cols-6">
                <Result label="Base" value={fmtBRL(calc.base)} />
                <Result label="Preço mínimo" value={fmtBRL(calc.min)} strong />
                <Result label="Preço ideal" value={fmtBRL(calc.ideal)} strong />
                <Result label="Margem atual" value={fmtPct(calc.marginNow)} />
                <Result label="Lucro por hora" value={fmtBRL(calc.profitPerHour)} />
                <div>
                  <Chip tone={TONE[calc.status]}>{STATUS_LABEL[calc.status]}</Chip>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
