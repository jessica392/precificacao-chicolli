import { createFileRoute } from "@tanstack/react-router";

import { Card, Chip, NumberCell, PageHeader } from "@/components/app/fields";
import { useAppData, useDb } from "@/lib/data";
import { fmtBRL, fmtPct } from "@/lib/format";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/parametros")({
  head: () => pageHead("Parâmetros", "Horas de cadeira, impostos, taxas e margem-alvo usados nos cálculos."),
  component: Parametros,
});

function Parametros() {
  const { data, model } = useAppData();
  const db = useDb();
  const p = data.parameters;

  const fields = [
    {
      key: "chair_hours_month" as const,
      title: "Horas de cadeira por mês",
      help: "Quantas horas por mês a clínica atende pacientes (somando todas as cadeiras). Ex.: 8 horas por dia × 22 dias = 176.",
      suffix: "h",
      decimals: 0,
      pending: p.chair_hours_month == null || p.chair_hours_month <= 0,
    },
    {
      key: "tax_pct" as const,
      title: "Impostos sobre a receita",
      help: "Quanto de cada venda vai para impostos. Pergunte ao contador. Ex.: 6,0.",
      suffix: "%",
      decimals: 1,
      pending: p.tax_pct == null,
    },
    {
      key: "card_fee_pct" as const,
      title: "Taxa média de cartão",
      help: "Em média, quanto a maquininha desconta de cada venda. Usado na tela de Preços.",
      suffix: "%",
      decimals: 1,
      pending: false,
    },
    {
      key: "commission_pct" as const,
      title: "Comissões",
      help: "Percentual pago a quem vende ou realiza o procedimento. Se não paga comissão, deixe 0.",
      suffix: "%",
      decimals: 1,
      pending: false,
    },
    {
      key: "target_margin_pct" as const,
      title: "Margem-alvo do preço ideal",
      help: "Quanto de lucro a clínica quer que sobre em cada venda, depois de pagar tudo.",
      suffix: "%",
      decimals: 1,
      pending: false,
    },
  ];

  return (
    <div>
      <PageHeader title="Parâmetros" subtitle="Números gerais usados em todos os cálculos de preço." />
      <div className="grid gap-4 lg:grid-cols-2">
        {fields.map((f) => (
          <Card key={f.key}>
            <div className="grid grid-cols-[minmax(0,1fr)_9rem] items-start gap-4">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-semibold text-primary">
                  {f.title} {f.pending && <Chip tone="amber">Pendente</Chip>}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{f.help}</p>
              </div>
              <NumberCell
                label={f.title}
                value={p[f.key]}
                suffix={f.suffix}
                decimals={f.decimals}
                maxDecimals={2}
                pending={f.pending}
                onSave={(v) => db.updateParams({ [f.key]: v })}
              />
            </div>
          </Card>
        ))}
      </div>
      <Card className="mt-4">
        <p className="text-sm text-muted-foreground">
          Com esses números: custo da hora clínica{" "}
          <strong className="font-mono text-foreground">{fmtBRL(model.hourCost)}</strong> · deduções sobre o preço{" "}
          <strong className="font-mono text-foreground">{fmtPct(model.deductions)}</strong>.
        </p>
      </Card>
    </div>
  );
}
