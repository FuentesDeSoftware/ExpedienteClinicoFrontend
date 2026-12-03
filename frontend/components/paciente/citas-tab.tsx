"use client";

import { useQuery } from "@tanstack/react-query";
import { EstadoCitaBadge } from "@/components/estado-cita-badge";
import { EmptyState, ErrorState, LoadingRows } from "@/components/states";
import { api } from "@/lib/api";
import { formatFechaHora } from "@/lib/format";
import type { Cita } from "@/lib/types";

export function CitasTab({ pacienteId }: { pacienteId: number }) {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["citas", "paciente", pacienteId],
    queryFn: () => api<Cita[]>(`/citas?pacienteId=${pacienteId}&desde=2000-01-01&hasta=2100-12-31`),
  });

  if (isPending) return <LoadingRows />;
  if (isError) return <ErrorState error={error} />;
  if (data.length === 0) return <EmptyState>El paciente no tiene citas.</EmptyState>;

  return (
    <ul className="divide-y rounded-lg border">
      {[...data].reverse().map((c) => (
        <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
          <div>
            <p className="font-medium">{formatFechaHora(c.fechaHora)}</p>
            <p className="text-sm text-muted-foreground">
              {c.medicoNombre} · {c.motivo || "Sin motivo"}
            </p>
          </div>
          <EstadoCitaBadge estado={c.estado} />
        </li>
      ))}
    </ul>
  );
}
