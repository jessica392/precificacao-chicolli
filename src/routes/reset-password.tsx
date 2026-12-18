import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { AuthFrame } from "@/components/app/brand";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nova senha · Precificação Instituto Chicolli" },
      { name: "description", content: "Crie uma nova senha para acessar a precificação do Instituto Chicolli." },
      { property: "og:title", content: "Nova senha · Precificação Instituto Chicolli" },
      { property: "og:description", content: "Crie uma nova senha para acessar a precificação do Instituto Chicolli." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState<"checking" | "ok" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const isRecovery = window.location.hash.includes("type=recovery");
    void supabase.auth.getSession().then(({ data }) => {
      setReady(data.session || isRecovery ? "ok" : "invalid");
    });
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) {
      setError("Não foi possível salvar a nova senha. Peça um novo link e tente de novo.");
      return;
    }
    await navigate({ to: "/inicio", replace: true });
  }

  return (
    <AuthFrame>
      <h2 className="text-xl font-bold text-primary">Criar nova senha</h2>
      {ready === "checking" && <p className="mt-4 text-sm text-muted-foreground">Carregando…</p>}
      {ready === "invalid" && (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-muted-foreground">
            Este link expirou ou já foi usado. Peça um novo link em “Esqueci minha senha”.
          </p>
          <Button asChild className="h-12 w-full text-base">
            <Link to="/auth">Voltar para a entrada</Link>
          </Button>
        </div>
      )}
      {ready === "ok" && (
        <form onSubmit={submit} className="mt-4 space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Nova senha</span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              className="cell h-12"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy} className="h-12 w-full text-base">
            {busy ? "Salvando…" : "Salvar nova senha"}
          </Button>
        </form>
      )}
    </AuthFrame>
  );
}
