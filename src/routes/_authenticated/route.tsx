import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { Check, CloudOff, Loader2, LogOut } from "lucide-react";

import { BrandTitle, Footer } from "@/components/app/brand";
import { RouteError, RouteNotFound } from "@/components/app/route-states";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { ADMIN_EMAIL, appDataQuery } from "@/lib/data";
import { useSaveState } from "@/lib/save-status";

// Portão do app: só entra quem está logado E com e-mail na lista de liberados.
// A sessão fica no navegador, por isso esta parte não é renderizada no servidor.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ context }) => {
    const access = await context.queryClient.fetchQuery({
      queryKey: ["access"],
      staleTime: 60_000,
      queryFn: async () => {
        const { data } = await supabase.auth.getUser();
        const email = data.user?.email?.toLowerCase() ?? null;
        if (!email) return { email: null, allowed: false };
        const { data: allowed, error } = await supabase.rpc("is_allowed");
        if (error) throw error;
        return { email, allowed: allowed === true };
      },
    });
    if (!access.email) {
      context.queryClient.removeQueries({ queryKey: ["access"] });
      throw redirect({ to: "/auth" });
    }
    if (!access.allowed) {
      context.queryClient.removeQueries({ queryKey: ["access"] });
      // O aviso fica guardado porque sair da conta refaz esta checagem e trocaria o destino.
      window.sessionStorage.setItem("acesso-negado", "1");
      await supabase.auth.signOut();
      throw redirect({ to: "/auth", search: { negado: true } });
    }
    return { userEmail: access.email, isAdmin: access.email === ADMIN_EMAIL };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(appDataQuery),
  component: Shell,
  pendingComponent: () => (
    <div className="flex min-h-screen items-center justify-center text-muted-foreground">
      <Loader2 className="mr-2 size-5 animate-spin" /> Carregando…
    </div>
  ),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const TABS = [
  { to: "/inicio", label: "Início" },
  { to: "/despesas", label: "Despesas fixas" },
  { to: "/insumos", label: "Insumos" },
  { to: "/fichas", label: "Fichas técnicas" },
  { to: "/precos", label: "Preços" },
  { to: "/negociacao", label: "Negociação" },
  { to: "/parametros", label: "Parâmetros" },
] as const;

const tabClass =
  "shrink-0 border-b-2 border-transparent px-3 py-3 text-sm font-semibold whitespace-nowrap text-brand-deep-foreground/70 transition-colors hover:text-brand-deep-foreground";
const tabActive = { className: "!border-gold !text-gold" };

function SaveBadge() {
  const state = useSaveState();
  if (state === "idle") return null;
  return (
    <span
      role="status"
      className="inline-flex items-center gap-1 text-xs font-medium text-brand-deep-foreground/80"
    >
      {state === "saving" && (
        <>
          <Loader2 className="size-3.5 animate-spin" /> Salvando…
        </>
      )}
      {state === "saved" && (
        <>
          <Check className="size-3.5 text-gold" /> Salvo
        </>
      )}
      {state === "error" && (
        <>
          <CloudOff className="size-3.5 text-gold" /> Não salvou
        </>
      )}
    </span>
  );
}

function Shell() {
  const { userEmail, isAdmin } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 bg-brand-deep text-brand-deep-foreground shadow-md">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 pt-3">
          <div className="min-w-0">
            <p className="truncate font-display text-2xl leading-tight font-semibold sm:text-3xl">
              <BrandTitle />
            </p>
            <p className="truncate text-[11px] font-semibold tracking-[0.2em] text-gold uppercase">
              JV Gestão de Negócios
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <SaveBadge />
            <span className="hidden max-w-48 truncate text-xs text-brand-deep-foreground/70 lg:inline">
              {userEmail}
            </span>
            <Button
              variant="ghost"
              onClick={signOut}
              className="h-10 px-3 text-brand-deep-foreground hover:bg-primary hover:text-brand-deep-foreground"
            >
              <LogOut /> <span className="hidden sm:inline">Sair</span>
            </Button>
          </div>
        </div>
        <nav
          aria-label="Menu"
          className="scrollbar-none mx-auto mt-1 flex max-w-6xl gap-1 overflow-x-auto px-2"
        >
          {TABS.map((t) => (
            <Link key={t.to} to={t.to} className={tabClass} activeProps={tabActive}>
              {t.label}
            </Link>
          ))}
          {isAdmin && (
            <Link to="/acessos" className={tabClass} activeProps={tabActive}>
              Acessos
            </Link>
          )}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
