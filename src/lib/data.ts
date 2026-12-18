import { queryOptions, useQueryClient, useSuspenseQuery, type QueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { buildModel } from "@/lib/pricing";
import { trackSave } from "@/lib/save-status";

export const ADMIN_EMAIL = "jessica@jvgestaodenegocios.com";

export const EXPENSE_CATEGORIES = [
  "Pessoal",
  "Estrutura",
  "Marketing",
  "Administrativo",
  "Impostos e taxas",
  "Seguros",
  "Outros",
] as const;

export type AppData = {
  fixed_expenses: Tables<"fixed_expenses">[];
  supplies: Tables<"supplies">[];
  tech_sheets: Tables<"tech_sheets">[];
  tech_sheet_items: Tables<"tech_sheet_items">[];
  procedures: Tables<"procedures">[];
  card_machines: Tables<"card_machines">[];
  card_rates: Tables<"card_rates">[];
  parameters: Tables<"parameters">;
};

export type ListTable = Exclude<keyof AppData, "parameters">;
export type Row<T extends ListTable> = AppData[T][number];

const LIST_TABLES: ListTable[] = [
  "fixed_expenses",
  "supplies",
  "tech_sheets",
  "tech_sheet_items",
  "procedures",
  "card_machines",
  "card_rates",
];

const DEFAULT_PARAMS: Tables<"parameters"> = {
  id: 1,
  chair_hours_month: null,
  tax_pct: null,
  card_fee_pct: 2,
  commission_pct: 0,
  target_margin_pct: 25,
};

// O cliente é tipado por tabela; aqui tratamos todas as listas do mesmo jeito.
const from = (table: ListTable) => supabase.from(table as "supplies");

async function fetchAll(): Promise<AppData> {
  const [lists, params] = await Promise.all([
    Promise.all(
      LIST_TABLES.map(async (t) => {
        const { data, error } = await from(t).select("*").order("position").order("id");
        if (error) throw error;
        return data as unknown[];
      }),
    ),
    supabase.from("parameters").select("*").eq("id", 1).maybeSingle(),
  ]);
  if (params.error) throw params.error;
  const out: Record<string, unknown> = { parameters: params.data ?? DEFAULT_PARAMS };
  LIST_TABLES.forEach((t, i) => {
    out[t] = lists[i] ?? [];
  });
  return out as AppData;
}

export const appDataQuery = queryOptions({
  queryKey: ["app-data"],
  queryFn: fetchAll,
  staleTime: 30_000,
});

export function useAppData() {
  const { data } = useSuspenseQuery(appDataQuery);
  const model = useMemo(() => buildModel(data), [data]);
  return { data, model };
}

function failed(qc: QueryClient, e: unknown) {
  console.error(e);
  toast.error("Não foi possível salvar. Confira a internet e tente de novo.");
  void qc.invalidateQueries({ queryKey: appDataQuery.queryKey });
}

function patchCache(qc: QueryClient, fn: (d: AppData) => AppData) {
  qc.setQueryData(appDataQuery.queryKey, (d) => (d ? fn(d) : d));
}

/** Gravações com atualização imediata da tela e salvamento automático. */
export function useDb() {
  const qc = useQueryClient();
  return useMemo(() => {
    async function run(work: PromiseLike<{ error: unknown }>) {
      try {
        const { error } = await trackSave(work);
        if (error) throw error;
        return true;
      } catch (e) {
        failed(qc, e);
        return false;
      }
    }

    return {
      update<T extends ListTable>(table: T, id: string, patch: Partial<Row<T>>) {
        patchCache(qc, (d) => ({
          ...d,
          [table]: (d[table] as Row<T>[]).map((r) => (r.id === id ? { ...r, ...patch } : r)),
        }));
        return run(from(table).update(patch as never).eq("id", id));
      },

      async insert<T extends ListTable>(table: T, row: Partial<Row<T>>): Promise<Row<T> | null> {
        try {
          const { data, error } = await trackSave(
            from(table).insert(row as never).select().single(),
          );
          if (error) throw error;
          const created = data as unknown as Row<T>;
          patchCache(qc, (d) => ({ ...d, [table]: [...(d[table] as Row<T>[]), created] }));
          return created;
        } catch (e) {
          failed(qc, e);
          return null;
        }
      },

      async insertMany<T extends ListTable>(table: T, rows: Partial<Row<T>>[]) {
        if (rows.length === 0) return true;
        try {
          const { data, error } = await trackSave(from(table).insert(rows as never).select());
          if (error) throw error;
          const created = (data ?? []) as unknown as Row<T>[];
          patchCache(qc, (d) => ({ ...d, [table]: [...(d[table] as Row<T>[]), ...created] }));
          return true;
        } catch (e) {
          failed(qc, e);
          return false;
        }
      },

      async remove<T extends ListTable>(table: T, id: string) {
        patchCache(qc, (d) => ({
          ...d,
          [table]: (d[table] as Row<T>[]).filter((r) => r.id !== id),
        }));
        const okDone = await run(from(table).delete().eq("id", id));
        // Exclusões podem afetar outras listas (itens de ficha, taxas, procedimentos).
        if (okDone) void qc.invalidateQueries({ queryKey: appDataQuery.queryKey });
        return okDone;
      },

      /** Troca a ordem de duas linhas vizinhas. */
      async swap<T extends ListTable>(table: T, a: Row<T>, b: Row<T>) {
        patchCache(qc, (d) => ({
          ...d,
          [table]: (d[table] as Row<T>[])
            .map((r) =>
              r.id === a.id
                ? { ...r, position: b.position }
                : r.id === b.id
                  ? { ...r, position: a.position }
                  : r,
            )
            .sort((x, y) => x.position - y.position),
        }));
        await run(from(table).update({ position: b.position } as never).eq("id", a.id));
        await run(from(table).update({ position: a.position } as never).eq("id", b.id));
      },

      updateParams(patch: Partial<Tables<"parameters">>) {
        patchCache(qc, (d) => ({ ...d, parameters: { ...d.parameters, ...patch } }));
        return run(supabase.from("parameters").upsert({ id: 1, ...patch }));
      },
    };
  }, [qc]);
}
