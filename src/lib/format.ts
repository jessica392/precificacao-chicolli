const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

const ok = (n: number | null | undefined): n is number =>
  typeof n === "number" && Number.isFinite(n);

/** R$ 1.234,56 (ou "—" quando vazio). */
export function fmtBRL(n: number | null | undefined): string {
  return ok(n) ? brl.format(n) : "—";
}

/** 1.234,56 */
export function fmtNum(n: number | null | undefined, minDecimals = 2, maxDecimals = minDecimals) {
  if (!ok(n)) return "—";
  return n.toLocaleString("pt-BR", {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: Math.max(minDecimals, maxDecimals),
  });
}

/** Recebe fração (0,125) e devolve "12,5%". */
export function fmtPct(fraction: number | null | undefined, decimals = 1): string {
  if (!ok(fraction)) return "—";
  return `${fmtNum(fraction * 100, decimals)}%`;
}

/** Lê números no formato brasileiro: "1.234,56", "R$ 12,5", "2,0%". Vazio vira null. */
export function parseBR(input: string): number | null {
  let s = input.replace(/[R$%\s\u00a0]/g, "");
  if (s === "" || s === "-") return null;
  if (s.includes(",")) {
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, "");
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
