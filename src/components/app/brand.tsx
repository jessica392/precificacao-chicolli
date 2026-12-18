import type { ReactNode } from "react";

export function BrandTitle({ className }: { className?: string }) {
  return (
    <span className={className}>
      Precificação <span className="text-gold">·</span> Instituto Chicolli
    </span>
  );
}

export function Footer() {
  return (
    <footer className="px-4 py-6 text-center text-xs text-muted-foreground">
      JV Gestão de Negócios · Somente a gestão liberta.
    </footer>
  );
}

/** Moldura das telas de entrada (login e nova senha). */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="bg-brand-deep px-4 pt-12 pb-16 text-center text-brand-deep-foreground">
        <p className="text-xs font-semibold tracking-[0.25em] text-gold uppercase">
          JV Gestão de Negócios
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">
          <BrandTitle />
        </h1>
      </header>
      <main className="mx-auto -mt-8 w-full max-w-md flex-1 px-4">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">{children}</div>
      </main>
      <Footer />
    </div>
  );
}
