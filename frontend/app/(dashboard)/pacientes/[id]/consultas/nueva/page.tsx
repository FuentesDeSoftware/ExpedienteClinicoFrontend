"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConsultaForm } from "@/components/consulta-form";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { Consulta, Expediente, Paciente } from "@/lib/types";

export default function NuevaConsultaPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const paciente = useQuery({
    queryKey: ["paciente", Number(id)],
    queryFn: () => api<Paciente>(`/pacientes/${id}`),
  });
  const expediente = useQuery({
    queryKey: ["expediente", Number(id)],
    queryFn: () => api<Expediente>(`/pacientes/${id}/expediente`),
  });

  return (
    <>
      <PageHeader
        title="Nueva consulta"
        description={paciente.data ? `${paciente.data.nombreCompleto} · ${paciente.data.edad} años` : undefined}
      />
      {expediente.data?.alergias && (
        <div className="mb-4 flex max-w-4xl items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
          <AlertTriangle className="size-4 shrink-0" />
          <span>
            <strong>Alergias:</strong> {expediente.data.alergias}
          </span>
        </div>
      )}
      <Card className="max-w-4xl">
        <CardContent>
          <ConsultaForm
            onCancel={() => router.back()}
            onSubmit={async (payload) => {
              const consulta = await api<Consulta>(`/pacientes/${id}/consultas`, { method: "POST", json: payload });
              await queryClient.invalidateQueries({ queryKey: ["consultas", Number(id)] });
              toast.success("Consulta registrada");
              router.push(`/consultas/${consulta.id}`);
            }}
          />
        </CardContent>
      </Card>
    </>
  );
}
