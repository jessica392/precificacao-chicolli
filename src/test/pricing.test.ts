import { describe, expect, it } from "vitest";

import { fmtBRL, fmtPct, parseBR } from "@/lib/format";
import { buildModel, clinicHourCost, deductions, feeFor, priceCalc, saleProfit, saleVerdict } from "@/lib/pricing";

const params = { chair_hours_month: 100, tax_pct: 6, card_fee_pct: 2, commission_pct: 0, target_margin_pct: 25 };

describe("precificação", () => {
  it("hora clínica = despesas fixas ÷ horas de cadeira; vazia sem horas", () => {
    expect(clinicHourCost(10000, 100)).toBe(100);
    expect(clinicHourCost(10000, null)).toBeNull();
  });

  it("deduções = impostos + cartão + comissões", () => {
    expect(deductions(params)).toBeCloseTo(0.08);
  });

  it("calcula base, preço mínimo, ideal, margem e lucro por hora", () => {
    const c = priceCalc({ supplyCost: 50, hours: 1, hourCost: 100, deductions: 0.08, targetMargin: 0.25, price: 200 });
    expect(c.base).toBe(150);
    expect(c.min).toBeCloseTo(150 / 0.92);
    expect(c.ideal).toBeCloseTo(150 / 0.67);
    expect(c.marginNow).toBeCloseTo(0.17);
    expect(c.profitPerHour).toBeCloseTo(34);
    expect(c.status).toBe("abaixo_ideal");
  });

  it("classifica a situação do preço", () => {
    const at = (price: number | null) =>
      priceCalc({ supplyCost: 50, hours: 1, hourCost: 100, deductions: 0.08, targetMargin: 0.25, price }).status;
    expect(at(null)).toBe("definir");
    expect(at(160)).toBe("abaixo_minimo");
    expect(at(200)).toBe("abaixo_ideal");
    expect(at(230)).toBe("saudavel");
  });

  it("negociação: lucro = valor × (1 − impostos − comissões − taxa) − base", () => {
    const profit = saleProfit({ value: 1000, taxPct: 6, commissionPct: 4, feePct: 2.1, base: 500 });
    expect(profit).toBeCloseTo(379);
    expect(saleVerdict(profit, 1000, 0.25)).toBe("saudavel");
    expect(saleVerdict(100, 1000, 0.25)).toBe("aceitavel");
    expect(saleVerdict(-1, 1000, 0.25)).toBe("nao_vender");
  });

  it("escolhe a taxa pela faixa de parcelas", () => {
    const amex = { debit_pct: null, credit_1x_pct: 2.9, credit_2_6_pct: 3.85, credit_7_12_pct: 3.9 };
    expect(feeFor(amex, "pix")).toBe(0);
    expect(feeFor(amex, "debito")).toBeNull();
    expect(feeFor(amex, 1)).toBe(2.9);
    expect(feeFor(amex, 6)).toBe(3.85);
    expect(feeFor(amex, 7)).toBe(3.9);
  });

  it("conta pendências e usa o custo dos insumos da ficha", () => {
    const m = buildModel({
      fixed_expenses: [{ monthly_value: 1000 }, { monthly_value: 0 }],
      supplies: [
        { id: "a", name: "A", unit_cost: 10 },
        { id: "b", name: "B", unit_cost: null },
      ],
      tech_sheets: [{ id: "s", name: "Ficha" }],
      tech_sheet_items: [
        { sheet_id: "s", supply_id: "a", quantity: 3 },
        { sheet_id: "s", supply_id: "b", quantity: 1 },
      ],
      procedures: [
        { id: "p1", name: "P1", current_price: null, chair_hours: 1, sheet_id: "s", manual_supply_cost: null },
        { id: "p2", name: "P2", current_price: 10, chair_hours: 1, sheet_id: null, manual_supply_cost: null },
      ],
      parameters: { ...params, chair_hours_month: null, tax_pct: null },
    });
    expect(m.procedures[0]?.supplyCost).toBe(30);
    expect(m.procedures[0]?.missing).toEqual(["B"]);
    expect(m.pending).toEqual({ suppliesNoCost: 1, expensesZero: 1, proceduresNoSheet: 1, proceduresNoPrice: 1, paramsMissing: 2 });
    expect(m.hourCost).toBeNull();
  });
});

describe("formato brasileiro", () => {
  it("mostra R$ e percentuais com vírgula", () => {
    expect(fmtBRL(1234.56).replace(/\s/g, " ")).toBe("R$ 1.234,56");
    expect(fmtPct(0.125)).toBe("12,5%");
  });

  it("lê números digitados no formato brasileiro", () => {
    expect(parseBR("1.234,56")).toBe(1234.56);
    expect(parseBR("R$ 378,29")).toBe(378.29);
    expect(parseBR("2,0%")).toBe(2);
    expect(parseBR("40000")).toBe(40000);
    expect(parseBR("0.75")).toBe(0.75);
    expect(parseBR("")).toBeNull();
  });
});
