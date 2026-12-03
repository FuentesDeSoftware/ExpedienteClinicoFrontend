"use client";

import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import Link from "next/link";
import { EmptyState, ErrorState, LoadingRows } from "@/components/states";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatFechaHora } from "@/lib/format";
import type { Receta } from "@/lib/types";

export function RecetasTab({ pacienteId }: { pacienteId: number }) {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["recetas", pacienteId],
    queryFn: () => api<Receta[]>(`/pacientes/${pacienteId}/recetas`),
  });

  if (isPending) return <LoadingRows />;
  if (isError) return <ErrorState error={error} />;
  if (data.length === 0) return <EmptyState>El paciente no tiene recetas.</EmptyState>;

  return (
    <ul className="grid gap-3">
      {data.map((r) => (
        <li key={r.id} className="rounded-lg border p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <Link href={`/consultas/${r.consultaId}`} className="font-medium hover:underline">
                Receta #{r.id} · {formatFechaHora(r.fecha)}
              </Link>
              <p className="text-sm text-muted-foreground">
                {r.medicoNombre} · {r.diagnostico}
              </p>
            </div>
            <a
              href={`/api/backend/recetas/${r.id}/pdf`}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Download /> PDF
            </a>
          </div>
          <ul className="mt-2 list-inside list-disc text-sm">
            {r.items.map((i, idx) => (
              <li key={idx}>
                {i.medicamento} — {i.dosis}, {i.frecuencia}
                {i.duracion ? `, ${i.duracion}` : ""}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
