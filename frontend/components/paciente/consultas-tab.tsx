"use client";

import { useQuery } from "@tanstack/react-query";
import { FileText, Plus } from "lucide-react";
import Link from "next/link";
import { EmptyState, ErrorState, LoadingRows } from "@/components/states";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatFechaHora } from "@/lib/format";
import type { Consulta } from "@/lib/types";

export function ConsultasTab({ pacienteId }: { pacienteId: number }) {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["consultas", pacienteId],
    queryFn: () => api<Consulta[]>(`/pacientes/${pacienteId}/consultas`),
  });

  return (
    <div className="grid gap-4">
      <div className="flex justify-end">
        <Link href={`/pacientes/${pacienteId}/consultas/nueva`} className={buttonVariants()}>
          <Plus /> Nueva consulta
        </Link>
      </div>
      {isPending ? (
        <LoadingRows />
      ) : isError ? (
        <ErrorState error={error} />
      ) : data.length === 0 ? (
        <EmptyState>El paciente no tiene consultas registradas.</EmptyState>
      ) : (
        <ul className="grid gap-3">
          {data.map((c) => (
            <li key={c.id}>
              <Link
                href={`/consultas/${c.id}`}
                className="block rounded-lg border p-4 transition-colors hover:bg-muted/50"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{c.motivo}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatFechaHora(c.fecha)} · {c.medicoNombre}
                    </p>
                  </div>
                  {c.recetaId && (
                    <Badge variant="secondary">
                      <FileText /> Con receta
                    </Badge>
                  )}
                </div>
                <p className="mt-2 text-sm">
                  <span className="text-muted-foreground">Diagnóstico:</span> {c.diagnostico}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
