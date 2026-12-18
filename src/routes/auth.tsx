import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { AuthFrame } from "@/components/app/brand";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { negado?: boolean } =>
    s["negado"] === true || s["negado"] === "true" ? { negado: true } : {},
  head: () => ({
    meta: [
      { title: "Entrar · Precificação Instituto Chicolli" },
      { name: "description", content: "Entre com seu e-mail para acessar a precificação do Instituto Chicolli." },
      { property: "og:title", content: "Entrar · Precificação Instituto Chicolli" },
      { property: "og:description", content: "Entre com seu e-mail para acessar a precificação do Instituto Chicolli." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type Mode = "senha" | "link" | "criar" | "esqueci";

const TITLES: Record<Mode, string> = {
  senha: "Entrar",
  link: "Entrar com link por e-mail",
  criar: "Criar minha senha",
  esqueci: "Esqueci minha senha",
};

function translate(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "E-mail ou senha incorretos.";
  if (m.includes("not confirmed")) return "Confirme seu e-mail pelo link que enviamos antes de entrar.";
  if (m.includes("already registered")) return "Esse e-mail já tem conta. Use “Entrar”.";
  if (m.includes("password")) return "A senha precisa ter pelo menos 6 caracteres.";
  if (m.includes("rate limit") || m.includes("security purposes"))
    return "Muitas tentativas. Aguarde um minuto e tente de novo.";
  return "Não foi possível concluir. Tente de novo.";
}

function AuthPage() {
  const search = Route.useSearch();
  const [flagged, setFlagged] = useState(false);
  const negado = search.negado === true || flagged;
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("senha");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // Quem chega pelo link do e-mail (ou já está logado) segue direto para o app.
  useEffect(() => {
    if (window.sessionStorage.getItem("acesso-negado")) {
      window.sessionStorage.removeItem("acesso-negado");
      setFlagged(true);
      return;
    }
    if (negado) return;
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/inicio", replace: true });
    });
  }, [navigate, negado]);

  function change(next: Mode) {
    setMode(next);
    setError(null);
    setInfo(null);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    const mail = email.trim().toLowerCase();
    const back = `${window.location.origin}/auth`;
    try {
      if (mode === "senha") {
        const { error: err } = await supabase.auth.signInWithPassword({ email: mail, password });
        if (err) throw err;
        await navigate({ to: "/inicio", replace: true });
      } else if (mode === "link") {
        const { error: err } = await supabase.auth.signInWithOtp({
          email: mail,
          options: { emailRedirectTo: back },
        });
        if (err) throw err;
        setInfo("Enviamos um link para o seu e-mail. Abra o e-mail e toque no link para entrar.");
      } else if (mode === "criar") {
        const { data, error: err } = await supabase.auth.signUp({
          email: mail,
          password,
          options: { emailRedirectTo: back },
        });
        if (err) throw err;
        if (data.session) await navigate({ to: "/inicio", replace: true });
        else setInfo("Quase lá! Enviamos um e-mail de confirmação. Toque no link do e-mail para entrar.");
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(mail, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (err) throw err;
        setInfo("Enviamos um e-mail com o link para criar uma nova senha.");
      }
    } catch (err) {
      setError(translate(err instanceof Error ? err.message : ""));
    } finally {
      setBusy(false);
    }
  }

  const needsPassword = mode === "senha" || mode === "criar";

  return (
    <AuthFrame>
      {negado && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive"
        >
          Acesso não liberado. Fale com a JV.
        </div>
      )}
      <h2 className="text-xl font-bold text-primary">{TITLES[mode]}</h2>
      <form onSubmit={submit} className="mt-4 space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">E-mail</span>
          <input
            type="email"
            required
            autoComplete="email"
            className="cell h-12"
            placeholder="voce@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {needsPassword && (
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Senha</span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === "criar" ? "new-password" : "current-password"}
              className="cell h-12"
              placeholder={mode === "criar" ? "Crie uma senha (mínimo 6 caracteres)" : "Sua senha"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        {info && (
          <p role="status" className="rounded-lg bg-success/15 px-4 py-3 text-sm font-medium text-success">
            {info}
          </p>
        )}
        <Button type="submit" disabled={busy} className="h-12 w-full text-base">
          {busy
            ? "Aguarde…"
            : mode === "senha"
              ? "Entrar"
              : mode === "link"
                ? "Receber link por e-mail"
                : mode === "criar"
                  ? "Criar conta"
                  : "Enviar link para nova senha"}
        </Button>
      </form>

      <div className="mt-5 flex flex-col gap-1 border-t border-border pt-4">
        {mode !== "senha" && (
          <Button variant="ghost" className="h-11 justify-start" onClick={() => change("senha")}>
            Entrar com e-mail e senha
          </Button>
        )}
        {mode !== "link" && (
          <Button variant="ghost" className="h-11 justify-start" onClick={() => change("link")}>
            Entrar sem senha (link por e-mail)
          </Button>
        )}
        {mode !== "criar" && (
          <Button variant="ghost" className="h-11 justify-start" onClick={() => change("criar")}>
            Primeiro acesso? Criar minha senha
          </Button>
        )}
        {mode !== "esqueci" && (
          <Button variant="ghost" className="h-11 justify-start" onClick={() => change("esqueci")}>
            Esqueci minha senha
          </Button>
        )}
      </div>
    </AuthFrame>
  );
}
