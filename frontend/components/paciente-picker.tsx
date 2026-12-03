"use client";

import { useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { Page, Paciente } from "@/lib/types";

/** Buscador de pacientes para formularios: muestra resultados mientras se escribe. */
export function PacientePicker({
  id,
  value,
  onChange,
  invalid,
}: {
  id: string;
  value: { id: number; nombre: string } | null;
  onChange: (value: { id: number; nombre: string } | null) => void;
  invalid?: boolean;
}) {
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 250);
    return () => clearTimeout(t);
  }, [search]);

  const { data } = useQuery({
    queryKey: ["pacientes", "picker", q],
    queryFn: () => api<Page<Paciente>>(`/pacientes?${new URLSearchParams({ q, size: "6" })}`),
    enabled: q.length >= 2,
  });

  if (value) {
    return (
      <div className="flex h-8 items-center justify-between rounded-lg border bg-muted/40 px-2.5 text-sm">
        <span className="truncate">{value.nombre}</span>
        <Button type="button" variant="ghost" size="icon-xs" onClick={() => onChange(null)} aria-label="Cambiar paciente">
          <X />
        </Button>
      </div>
    );
  }

  return (
    <div className="relative">
      <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        id={id}
        className="pl-8"
        placeholder="Escribe al menos 2 letras…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-invalid={invalid}
        autoComplete="off"
      />
      {q.length >= 2 && data && (
        <ul className="absolute z-10 mt-1 max-h-56 w-full overflow-auto rounded-lg border bg-popover p-1 shadow-md">
          {data.content.length === 0 ? (
            <li className="px-2 py-1.5 text-sm text-muted-foreground">Sin resultados</li>
          ) : (
            data.content.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="w-full rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
                  onClick={() => onChange({ id: p.id, nombre: p.nombreCompleto })}
                >
                  {p.nombreCompleto}
                  <span className="ml-2 text-xs text-muted-foreground">{p.edad} años</span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
