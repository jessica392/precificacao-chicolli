import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";

import { Card, PageHeader, Stat } from "@/components/app/fields";
import { useAppData } from "@/lib/data";
import { fmtBRL, fmtPct } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/inicio")({
  head: () => pageHead("Início", "O que falta preencher e os principais números da clínica."),
  component: Inicio,
});

function PendingCard({ count, title, hint, children }: { count: number; title: string; hint: string; children: ReactNode }) {
  const done = count === 0;
  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border bg-card p-4 shadow-xs",
        done ? "border-border" : "border-gold/70",
      )}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-primary">{title}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{done ? "Tudo preenchido." : hint}</p>
        </div>
        {done ? (
          <CheckCircle2 className="size-8 shrink-0 text-success" aria-label="Completo" />
        ) : (
          <span className="shrink-0 font-mono text-3xl font-semibold text-warning">{count}</span>
        )}
      </div>
      {!done && <div className="mt-4">{children}</div>}
    </div>
  );
}

const goClass =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90";

function Inicio() {
  const { model } = useAppData();
  const { pending } = model;
  const percent = Math.round(model.progress * 100);

  return (
    <div>
      <PageHeader title="O que falta preencher" subtitle="Vá preenchendo aos poucos. Tudo é salvo automaticamente." />

      <Card className="mb-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-semibold text-primary">Progresso geral</p>
          <p className="font-mono text-2xl font-semibold text-primary">{percent}% preenchido</p>
        </div>
        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Percentual preenchido"
          className="mt-3 h-3 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${percent}%` }} />
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <PendingCard count={pending.suppliesNoCost} title="Insumos sem custo" hint="Materiais com custo vazio ou zero.">
          <Link to="/insumos" search={{ semCusto: true }} className={goClass}>
            Preencher custos <ArrowRight className="size-4" />
          </Link>
        </PendingCard>
        <PendingCard count={pending.expensesZero} title="Despesas fixas com valor 0" hint="Despesas ainda sem valor mensal.">
          <Link to="/despesas" search={{ pendentes: true }} className={goClass}>
            Preencher valores <ArrowRight className="size-4" />
          </Link>
        </PendingCard>
        <PendingCard count={pending.proceduresNoSheet} title="Procedimentos sem ficha técnica" hint="Sem ficha e sem custo de insumos digitado.">
          <Link to="/precos" className={goClass}>
            Escolher ficha <ArrowRight className="size-4" />
          </Link>
        </PendingCard>
        <PendingCard count={pending.proceduresNoPrice} title="Procedimentos sem preço" hint="Falta informar o preço cobrado hoje.">
          <Link to="/precos" className={goClass}>
            Informar preços <ArrowRight className="size-4" />
          </Link>
        </PendingCard>
        <PendingCard count={pending.paramsMissing} title="Parâmetros não preenchidos" hint="Horas de cadeira por mês e impostos.">
          <Link to="/parametros" className={goClass}>
            Preencher parâmetros <ArrowRight className="size-4" />
          </Link>
        </PendingCard>
      </div>

      <h2 className="mt-8 mb-3 text-lg font-bold text-primary">Números da clínica</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <Stat label="Despesas fixas por mês" value={fmtBRL(model.fixedTotal)} />
        </Card>
        <Card>
          <Stat
            label="Custo da hora clínica"
            value={fmtBRL(model.hourCost)}
            hint={model.hourCost == null ? "Preencha as horas de cadeira em Parâmetros." : "Despesas ÷ horas de cadeira"}
          />
        </Card>
        <Card>
          <Stat label="Deduções sobre o preço" value={fmtPct(model.deductions)} hint="Impostos + cartão + comissões" />
        </Card>
        <Card>
          <Stat
            label="Abaixo do preço ideal"
            value={`${model.belowIdeal} de ${model.procedures.length}`}
            hint="Procedimentos com preço abaixo do ideal"
          />
        </Card>
      </div>
    </div>
  );
}
