"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { PacienteForm } from "@/components/paciente-form";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { Paciente } from "@/lib/types";

export default function NuevoPacientePage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return (
    <>
      <PageHeader title="Nuevo paciente" description="Al registrarlo se crea también su expediente clínico" />
      <Card className="max-w-3xl">
        <CardContent>
          <PacienteForm
            submitLabel="Registrar paciente"
            onSubmit={async (values) => {
              const paciente = await api<Paciente>("/pacientes", { method: "POST", json: values });
              await queryClient.invalidateQueries({ queryKey: ["pacientes"] });
              toast.success("Paciente registrado");
              router.push(`/pacientes/${paciente.id}`);
            }}
          />
        </CardContent>
      </Card>
    </>
  );
}
