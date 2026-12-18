import { useEffect, useState, type ReactNode } from "react";
import { Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { fmtNum, parseBR } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Rótulo que aparece só no celular (no computador há cabeçalho de colunas). */
export function Field({
  label,
  always = false,
  className,
  children,
}: {
  label: string;
  always?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("block min-w-0", className)}>
      <span
        className={cn(
          "mb-1 block text-xs font-semibold tracking-wide text-muted-foreground uppercase",
          !always && "md:hidden",
        )}
      >
        {label}
      </span>
      {children}
    </label>
  );
}

export function TextCell({
  value,
  onSave,
  placeholder,
  className,
  label,
  autoFocus,
  list,
}: {
  value: string;
  onSave: (v: string) => void;
  placeholder?: string;
  className?: string;
  label: string;
  autoFocus?: boolean;
  list?: string;
}) {
  const [draft, setDraft] = useState(value);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!focused) setDraft(value);
  }, [value, focused]);
  return (
    <input
      aria-label={label}
      className={cn("cell", className)}
      value={draft}
      placeholder={placeholder}
      autoFocus={autoFocus}
      list={list}
      onChange={(e) => setDraft(e.target.value)}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        const next = draft.trim();
        if (next !== value) onSave(next);
        else setDraft(value);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
    />
  );
}

export function NumberCell({
  value,
  onSave,
  decimals = 2,
  maxDecimals,
  prefix,
  suffix,
  placeholder = "preencher",
  allowEmpty = true,
  className,
  label,
  pending = false,
}: {
  value: number | null;
  onSave: (v: number | null) => void;
  decimals?: number;
  maxDecimals?: number;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
  allowEmpty?: boolean;
  className?: string;
  label: string;
  /** Destaca o campo como pendente (vazio ou zero). */
  pending?: boolean;
}) {
  const shown = value == null ? "" : fmtNum(value, decimals, maxDecimals ?? decimals);
  const [draft, setDraft] = useState(shown);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!focused) setDraft(shown);
  }, [shown, focused]);
  return (
    <div className="relative min-w-0">
      {prefix && (
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">
          {prefix}
        </span>
      )}
      <input
        aria-label={label}
        inputMode="decimal"
        className={cn(
          "cell text-right font-mono",
          prefix && "pl-10",
          suffix && "pr-8",
          pending && "border-warning/60 bg-warning/10",
          className,
        )}
        value={draft}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => {
          setFocused(true);
          e.currentTarget.select();
        }}
        onBlur={() => {
          setFocused(false);
          let next = parseBR(draft);
          if (next == null && !allowEmpty) next = 0;
          if (next !== value) onSave(next);
          else setDraft(shown);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
      {suffix && (
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground">
          {suffix}
        </span>
      )}
    </div>
  );
}

export function ConfirmDelete({
  title,
  description = "Essa ação não pode ser desfeita.",
  onConfirm,
  children,
}: {
  title: string;
  description?: string;
  onConfirm: () => void;
  children?: ReactNode;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {children ?? (
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            aria-label="Excluir"
          >
            <Trash2 />
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11">Cancelar</AlertDialogCancel>
          <AlertDialogAction
            className="h-11 bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={onConfirm}
          >
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-primary">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-4 shadow-xs", className)}>
      {children}
    </div>
  );
}

export function EmptyState({ title, hint, children }: { title: string; hint?: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center">
      <p className="text-base font-semibold text-primary">{title}</p>
      {hint && <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{hint}</p>}
      {children && <div className="mt-4 flex justify-center">{children}</div>}
    </div>
  );
}

const CHIP_TONES = {
  gray: "bg-muted text-muted-foreground border-border",
  red: "bg-destructive/10 text-destructive border-destructive/30",
  amber: "bg-warning/15 text-warning border-warning/40",
  green: "bg-success/15 text-success border-success/40",
} as const;

export function Chip({ tone, children }: { tone: keyof typeof CHIP_TONES; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        CHIP_TONES[tone],
      )}
    >
      {children}
    </span>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 truncate font-mono text-xl font-semibold text-foreground">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
