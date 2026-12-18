// Regras de precificação da clínica. Funções puras, cobertas por src/test/pricing.test.ts.

export type ParamsLike = {
  chair_hours_month: number | null;
  tax_pct: number | null;
  card_fee_pct: number | null;
  commission_pct: number | null;
  target_margin_pct: number | null;
};

export const pct = (v: number | null | undefined) => (v ?? 0) / 100;

export function totalFixed(expenses: { monthly_value: number }[]): number {
  return expenses.reduce((sum, e) => sum + (e.monthly_value || 0), 0);
}

/** Custo da hora clínica = despesas fixas ÷ horas de cadeira por mês. */
export function clinicHourCost(total: number, chairHoursMonth: number | null): number | null {
  return chairHoursMonth != null && chairHoursMonth > 0 ? total / chairHoursMonth : null;
}

/** Deduções = impostos + taxa média de cartão + comissões (em fração). */
export function deductions(p: ParamsLike): number {
  return pct(p.tax_pct) + pct(p.card_fee_pct) + pct(p.commission_pct);
}

export type SheetCost = { total: number; missing: string[]; count: number };

export function sheetCost(
  sheetId: string,
  items: { sheet_id: string; supply_id: string; quantity: number }[],
  supplyById: Map<string, { name: string; unit_cost: number | null }>,
): SheetCost {
  const out: SheetCost = { total: 0, missing: [], count: 0 };
  for (const it of items) {
    if (it.sheet_id !== sheetId) continue;
    out.count += 1;
    const s = supplyById.get(it.supply_id);
    if (!s) continue;
    if (s.unit_cost == null || s.unit_cost <= 0) out.missing.push(s.name);
    else out.total += s.unit_cost * it.quantity;
  }
  return out;
}

export type PriceStatus =
  "definir" | "sem_parametros" | "abaixo_minimo" | "abaixo_ideal" | "saudavel";

export const STATUS_LABEL: Record<PriceStatus, string> = {
  definir: "Definir preço",
  sem_parametros: "Faltam parâmetros",
  abaixo_minimo: "Abaixo do mínimo",
  abaixo_ideal: "Abaixo do ideal",
  saudavel: "Saudável",
};

export type PriceCalc = {
  base: number | null;
  min: number | null;
  ideal: number | null;
  marginNow: number | null;
  profitPerHour: number | null;
  status: PriceStatus;
};

export function priceCalc(input: {
  supplyCost: number;
  hours: number;
  hourCost: number | null;
  deductions: number;
  targetMargin: number;
  price: number | null;
}): PriceCalc {
  const { supplyCost, hours, hourCost, deductions: d, targetMargin: m, price } = input;
  const base = hourCost == null ? null : supplyCost + hours * hourCost;
  const min = base != null && 1 - d > 0 ? base / (1 - d) : null;
  const ideal = base != null && 1 - d - m > 0 ? base / (1 - d - m) : null;
  const hasPrice = price != null && price > 0;
  const marginNow = hasPrice && base != null ? (price * (1 - d) - base) / price : null;
  const profitPerHour =
    hasPrice && hourCost != null && hours > 0
      ? (price * (1 - d) - supplyCost) / hours - hourCost
      : null;
  let status: PriceStatus;
  if (!hasPrice) status = "definir";
  else if (min == null || ideal == null) status = "sem_parametros";
  else if (price < min) status = "abaixo_minimo";
  else if (price < ideal) status = "abaixo_ideal";
  else status = "saudavel";
  return { base, min, ideal, marginNow, profitPerHour, status };
}

// ---------- Negociação ----------

export type RateLike = {
  debit_pct: number | null;
  credit_1x_pct: number | null;
  credit_2_6_pct: number | null;
  credit_7_12_pct: number | null;
};

/** "pix" | "debito" | número de parcelas no crédito (1 a 12). */
export type PayForm = "pix" | "debito" | number;

/** Taxa (em %) da forma de pagamento; null quando a bandeira não aceita. */
export function feeFor(rate: RateLike | undefined, form: PayForm): number | null {
  if (form === "pix") return 0;
  if (!rate) return null;
  if (form === "debito") return rate.debit_pct;
  if (form <= 1) return rate.credit_1x_pct;
  if (form <= 6) return rate.credit_2_6_pct;
  return rate.credit_7_12_pct;
}

/** Lucro = valor × (1 − impostos − comissões − taxa da forma) − base. */
export function saleProfit(input: {
  value: number;
  taxPct: number | null;
  commissionPct: number | null;
  feePct: number;
  base: number;
}): number {
  const { value, taxPct, commissionPct, feePct, base } = input;
  return value * (1 - pct(taxPct) - pct(commissionPct) - pct(feePct)) - base;
}

export type Verdict = "nao_vender" | "aceitavel" | "saudavel";

export const VERDICT_LABEL: Record<Verdict, string> = {
  nao_vender: "Não vender",
  aceitavel: "Aceitável, abaixo do ideal",
  saudavel: "Venda saudável",
};

export function saleVerdict(profit: number, value: number, targetMargin: number): Verdict {
  if (profit < 0 || value <= 0) return "nao_vender";
  return profit / value >= targetMargin ? "saudavel" : "aceitavel";
}

// ---------- Modelo completo ----------

export type DataLike = {
  fixed_expenses: { monthly_value: number }[];
  supplies: { id: string; name: string; unit_cost: number | null }[];
  tech_sheets: { id: string; name: string }[];
  tech_sheet_items: { sheet_id: string; supply_id: string; quantity: number }[];
  procedures: {
    id: string;
    name: string;
    current_price: number | null;
    chair_hours: number;
    sheet_id: string | null;
    manual_supply_cost: number | null;
  }[];
  parameters: ParamsLike;
};

export function buildModel<D extends DataLike>(data: D) {
  const p = data.parameters;
  const fixedTotal = totalFixed(data.fixed_expenses);
  const hourCost = clinicHourCost(fixedTotal, p.chair_hours_month);
  const ded = deductions(p);
  const targetMargin = pct(p.target_margin_pct);
  const supplyById = new Map(
    (data.supplies as D["supplies"][number][]).map((s) => [s.id, s] as const),
  );
  const sheetCosts = new Map(
    data.tech_sheets.map((s) => [s.id, sheetCost(s.id, data.tech_sheet_items, supplyById)]),
  );

  const procedures = (data.procedures as D["procedures"][number][]).map((proc) => {
    const sc = proc.sheet_id ? sheetCosts.get(proc.sheet_id) : undefined;
    const source: "ficha" | "manual" | "nenhum" = sc
      ? "ficha"
      : proc.manual_supply_cost != null
        ? "manual"
        : "nenhum";
    const supplyCost = sc ? sc.total : (proc.manual_supply_cost ?? 0);
    const calc = priceCalc({
      supplyCost,
      hours: proc.chair_hours,
      hourCost,
      deductions: ded,
      targetMargin,
      price: proc.current_price,
    });
    return { proc, source, supplyCost, missing: sc?.missing ?? [], calc };
  });

  const pending = {
    suppliesNoCost: data.supplies.filter((s) => s.unit_cost == null || s.unit_cost <= 0).length,
    expensesZero: data.fixed_expenses.filter((e) => !e.monthly_value).length,
    proceduresNoSheet: procedures.filter((x) => x.source === "nenhum").length,
    proceduresNoPrice: procedures.filter((x) => x.calc.status === "definir").length,
    paramsMissing:
      (p.chair_hours_month == null || p.chair_hours_month <= 0 ? 1 : 0) +
      (p.tax_pct == null ? 1 : 0),
  };
  const totalItems =
    data.supplies.length + data.fixed_expenses.length + data.procedures.length * 2 + 2;
  const pendingItems =
    pending.suppliesNoCost +
    pending.expensesZero +
    pending.proceduresNoSheet +
    pending.proceduresNoPrice +
    pending.paramsMissing;
  const progress = totalItems > 0 ? (totalItems - pendingItems) / totalItems : 0;
  const belowIdeal = procedures.filter(
    (x) => x.calc.status === "abaixo_minimo" || x.calc.status === "abaixo_ideal",
  ).length;

  return {
    fixedTotal,
    hourCost,
    deductions: ded,
    targetMargin,
    supplyById,
    sheetCosts,
    procedures,
    pending,
    progress,
    belowIdeal,
  };
}
