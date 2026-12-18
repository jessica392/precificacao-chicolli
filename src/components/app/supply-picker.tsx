import { Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fmtBRL } from "@/lib/format";

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export function SupplyPicker({
  supplies,
  onPick,
}: {
  supplies: { id: string; name: string; unit: string; unit_cost: number | null }[];
  onPick: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="h-11 w-full justify-start border-dashed sm:w-auto">
          <Plus /> Adicionar insumo
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(24rem,calc(100vw-2rem))] p-0">
        <Command filter={(value, search) => (norm(value).includes(norm(search)) ? 1 : 0)}>
          <CommandInput placeholder="Buscar insumo…" className="h-11 text-base" />
          <CommandList>
            <CommandEmpty>Nenhum insumo encontrado.</CommandEmpty>
            {supplies.map((s) => (
              <CommandItem
                key={s.id}
                value={`${s.name} ${s.id}`}
                onSelect={() => {
                  onPick(s.id);
                  setOpen(false);
                }}
                className="grid min-h-11 grid-cols-[minmax(0,1fr)_auto] gap-3"
              >
                <span className="truncate">{s.name || "(sem nome)"}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {s.unit_cost == null || s.unit_cost <= 0 ? "sem custo" : `${fmtBRL(s.unit_cost)}/${s.unit}`}
                </span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
