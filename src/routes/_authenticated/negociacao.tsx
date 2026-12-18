import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Settings2 } from "lucide-react";
import { useState } from "react";

import { Card, Chip, EmptyState, Field, NumberCell, PageHeader } from "@/components/app/fields";
import { Button } from "@/components/ui/button";
import { useAppData } from "@/lib/data";
import { fmtBRL, fmtNum } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { feeFor, saleProfit, saleVerdict, VERDICT_LABEL, type PayForm, type Verdict } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/negociacao")({
  head: () => pageHead("Negociação", "Simulador de lucro por forma de pagamento para a recepção."),
  component: Negociacao,
});

const FORMS: { form: PayForm; key: string; label: string }[] = [
  { form: "pix", key: "pix", label: "Pix / dinheiro" },
  { form: "debito", key: "debito", label: "Débito" },
  ...Array.from({ length: 12 }, (_, i) => ({
    form: i + 1,
    key: String(i + 1),
    label: i === 0 ? "Crédito à vista (1x)" : `Crédito ${i + 1}x`,
  })),
];

const TONE: Record<Verdict, "red" | "amber" | "green"> = { nao_vender: "red", aceitavel: "amber", saudavel: "green" };
const BOX: Record<Verdict, string> = {
  nao_vender: "border-destructive/40 bg-destructive/10 text-destructive",
  aceitavel: "border-warning/40 bg-warning/10 text-warning",
  saudavel: "border-success/40 bg-success/15 text-success",
};

function Negociacao() {
  const { data, model } = useAppData();
  const [machineId, setMachineId] = useState("");
  const [rateId, setRateId] = useState("");
  const [procId, setProcId] = useState("");
  const [value, setValue] = useState<number | null>(null);
  const [formKey, setFormKey] = useState("pix");

  const machine = data.card_machines.find((m) => m.id === machineId) ?? data.card_machines[0];
  const rates = data.card_rates.filter((r) => r.machine_id === machine?.id);
  const rate = rates.find((r) => r.id === rateId) ?? rates[0];
  const entry = model.procedures.find((x) => x.proc.id === procId) ?? model.procedures[0];
  const p = data.parameters;

  if (!entry) {
    return (
      <div>
        <PageHeader title="Negociação" />
        <EmptyState title="Cadastre um procedimento primeiro" hint="O simulador usa os procedimentos da tela Preços.">
          <Button asChild className="h-11">
            <Link to="/precos">Ir para Preços</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }

  const base = entry.calc.base;
  const rows = FORMS.map((f) => {
    const fee = feeFor(rate, f.form);
    if (fee == null || base == null || value == null || value <= 0) return { ...f, fee, profit: null, verdict: null };
    const profit = saleProfit({ value, taxPct: p.tax_pct, commissionPct: p.commission_pct, feePct: fee, base });
    return { ...f, fee, profit, verdict: saleVerdict(profit, value, model.targetMargin) };
  });
  const chosen = rows.find((r) => r.key === formKey) ?? rows[0];

  return (
    <div>
      <PageHeader title="Negociação" subtitle="Simule antes de fechar: veja quanto sobra em cada forma de pagamento.">
        <Button asChild variant="outline" className="h-11">
          <Link to="/taxas">
            <Settings2 /> Editar taxas das maquininhas
          </Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Procedimento" always className="sm:col-span-2">
              <select aria-label="Procedimento" className="cell" value={entry.proc.id} onChange={(e) => setProcId(e.target.value)}>
                {model.procedures.map((x) => (
                  <option key={x.proc.id} value={x.proc.id}>
                    {x.proc.name || "(sem nome)"}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Maquininha" always>
              <select aria-label="Maquininha" className="cell" value={machine?.id ?? ""} onChange={(e) => { setMachineId(e.target.value); setRateId(""); }}>
                {data.card_machines.length === 0 && <option value="">Nenhuma cadastrada</option>}
                {data.card_machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Bandeira" always>
              <select aria-label="Bandeira" className="cell" value={rate?.id ?? ""} onChange={(e) => setRateId(e.target.value)}>
                {rates.length === 0 && <option value="">Nenhuma cadastrada</option>}
                {rates.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.brand}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Valor negociado" always>
              <NumberCell label="Valor negociado" prefix="R$" value={value} placeholder="digite o valor" onSave={setValue} />
            </Field>
            <Field label="Forma de pagamento" always>
              <select aria-label="Forma de pagamento" className="cell" value={formKey} onChange={(e) => setFormKey(e.target.value)}>
                {rows.map((r) => (
                  <option key={r.key} value={r.key} disabled={r.fee == null}>
                    {r.label}
                    {r.fee == null ? " (não aceita)" : ""}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          {machine?.note && <p className="mt-3 text-xs text-muted-foreground">Obs.: {machine.note}</p>}
          <p className="mt-3 text-xs text-muted-foreground">
            Custo base do procedimento: <span className="font-mono">{fmtBRL(base)}</span> · Preço mínimo{" "}
            <span className="font-mono">{fmtBRL(entry.calc.min)}</span> · Preço ideal{" "}
            <span className="font-mono">{fmtBRL(entry.calc.ideal)}</span>
          </p>
        </Card>

        <div className={cn("flex flex-col justify-center rounded-xl border p-5", chosen?.verdict ? BOX[chosen.verdict] : "border-border bg-card text-muted-foreground")}>
          {base == null ? (
            <p className="flex items-start gap-2 text-sm text-warning">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                Falta preencher as horas de cadeira por mês em{" "}
                <Link to="/parametros" className="font-semibold underline underline-offset-4">
                  Parâmetros
                </Link>{" "}
                para calcular o lucro.
              </span>
            </p>
          ) : chosen?.verdict && chosen.profit != null ? (
            <>
              <p className="text-xs font-semibold tracking-wide uppercase">Lucro desta venda · {chosen.label}</p>
              <p className="mt-1 font-mono text-4xl font-semibold">{fmtBRL(chosen.profit)}</p>
              <p className="mt-2 text-2xl font-bold">{VERDICT_LABEL[chosen.verdict]}</p>
            </>
          ) : chosen?.fee == null ? (
            <p className="text-sm">Esta bandeira não aceita essa forma de pagamento. Escolha outra.</p>
          ) : (
            <p className="text-sm">Digite o valor negociado para ver o lucro e o veredito.</p>
          )}
        </div>
      </div>

      <Card className="mt-4 overflow-x-auto p-0">
        <table className="w-full min-w-[30rem] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs tracking-wide text-muted-foreground uppercase">
              <th className="px-4 py-3 font-semibold">Forma</th>
              <th className="px-4 py-3 text-right font-semibold">Taxa</th>
              <th className="px-4 py-3 text-right font-semibold">Lucro</th>
              <th className="px-4 py-3 font-semibold">Veredito</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className={cn("border-b border-border last:border-0", r.key === chosen?.key && "bg-accent")}>
                <td className="px-4 py-2.5 font-medium">{r.label}</td>
                <td className="px-4 py-2.5 text-right font-mono">{r.fee == null ? "—" : `${fmtNum(r.fee, 2)}%`}</td>
                <td className="px-4 py-2.5 text-right font-mono font-semibold">{fmtBRL(r.profit)}</td>
                <td className="px-4 py-2.5">
                  {r.verdict ? <Chip tone={TONE[r.verdict]}>{VERDICT_LABEL[r.verdict]}</Chip> : <span className="text-muted-foreground">{r.fee == null ? "Não aceita" : "—"}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
