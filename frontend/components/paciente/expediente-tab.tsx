"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form-field";
import { ErrorState, LoadingRows } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api, emptyToNull, errorMessage } from "@/lib/api";
import { formatFechaHora } from "@/lib/format";
import type { Expediente, Paciente } from "@/lib/types";

type ExpedienteValues = Omit<Expediente, "id" | "pacienteId" | "updatedAt">;

const CAMPOS: { name: keyof ExpedienteValues; label: string; soloMujeres?: boolean }[] = [
  { name: "alergias", label: "Alergias" },
  { name: "medicamentosActuales", label: "Medicamentos actuales" },
  { name: "antecedentesHeredofamiliares", label: "Antecedentes heredofamiliares" },
  { name: "antecedentesPatologicos", label: "Antecedentes personales patológicos" },
  { name: "antecedentesNoPatologicos", label: "Antecedentes personales no patológicos" },
  { name: "antecedentesGinecoObstetricos", label: "Antecedentes gineco-obstétricos", soloMujeres: true },
  { name: "notas", label: "Notas" },
];

export function ExpedienteTab({ paciente }: { paciente: Paciente }) {
  const query = useQuery({
    queryKey: ["expediente", paciente.id],
    queryFn: () => api<Expediente>(`/pacientes/${paciente.id}/expediente`),
  });

  if (query.isPending) return <LoadingRows rows={6} />;
  if (query.isError) return <ErrorState error={query.error} />;
  return <ExpedienteForm paciente={paciente} expediente={query.data} />;
}

function ExpedienteForm({ paciente, expediente }: { paciente: Paciente; expediente: Expediente }) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState, reset } = useForm<ExpedienteValues>({
    defaultValues: Object.fromEntries(CAMPOS.map((c) => [c.name, expediente[c.name] ?? ""])) as ExpedienteValues,
  });

  const mutation = useMutation({
    mutationFn: (values: ExpedienteValues) =>
      api<Expediente>(`/pacientes/${paciente.id}/expediente`, { method: "PUT", json: emptyToNull(values) }),
    onSuccess: (data) => {
      queryClient.setQueryData(["expediente", paciente.id], data);
      reset(Object.fromEntries(CAMPOS.map((c) => [c.name, data[c.name] ?? ""])) as ExpedienteValues);
      toast.success("Expediente actualizado");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const campos = CAMPOS.filter((c) => !c.soloMujeres || paciente.sexo !== "MASCULINO");

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="grid gap-4">
      {expediente.alergias && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
          <AlertTriangle className="size-4 shrink-0" />
          <span>
            <strong>Alergias:</strong> {expediente.alergias}
          </span>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {campos.map((c) => (
          <FormField key={c.name} label={c.label} htmlFor={c.name}>
            <Textarea id={c.name} rows={3} {...register(c.name)} />
          </FormField>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {expediente.updatedAt ? `Última actualización: ${formatFechaHora(expediente.updatedAt)}` : ""}
        </p>
        <Button type="submit" disabled={mutation.isPending || !formState.isDirty}>
          {mutation.isPending ? "Guardando…" : "Guardar expediente"}
        </Button>
      </div>
    </form>
  );
}
