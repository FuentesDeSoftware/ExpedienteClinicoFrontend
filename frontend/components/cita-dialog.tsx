"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/form-field";
import { NativeSelect } from "@/components/native-select";
import { PacientePicker } from "@/components/paciente-picker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { handleFormError } from "@/lib/form-errors";
import type { Cita, Medico } from "@/lib/types";

const schema = z.object({
  paciente: z.object({ id: z.number(), nombre: z.string() }, { message: "Selecciona un paciente" }).nullable()
    .refine((v) => v !== null, "Selecciona un paciente"),
  medicoId: z.string().min(1, "Selecciona un médico"),
  fecha: z.string().min(1, "Requerido"),
  hora: z.string().min(1, "Requerido"),
  duracionMinutos: z.string(),
  motivo: z.string().max(255),
});
type FormInput = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

const DURACIONES = [15, 20, 30, 45, 60, 90];

export function CitaDialog({
  open,
  onOpenChange,
  cita,
  fechaInicial,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cita?: Cita | null;
  fechaInicial: string;
  onSaved: (cita: Cita) => void;
}) {
  const medicos = useQuery({ queryKey: ["medicos"], queryFn: () => api<Medico[]>("/usuarios/medicos") });

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    defaultValues: {
      paciente: cita ? { id: cita.pacienteId, nombre: cita.pacienteNombre } : null,
      medicoId: cita ? String(cita.medicoId) : "",
      fecha: cita ? cita.fechaHora.slice(0, 10) : fechaInicial,
      hora: cita ? cita.fechaHora.slice(11, 16) : "09:00",
      duracionMinutos: String(cita?.duracionMinutos ?? 30),
      motivo: cita?.motivo ?? "",
    },
  });

  const submit = handleSubmit(async (v) => {
    const body = {
      pacienteId: v.paciente.id,
      medicoId: Number(v.medicoId),
      fechaHora: `${v.fecha}T${v.hora}:00`,
      duracionMinutos: Number(v.duracionMinutos),
      motivo: v.motivo.trim() || null,
    };
    try {
      const saved = cita
        ? await api<Cita>(`/citas/${cita.id}`, { method: "PUT", json: body })
        : await api<Cita>("/citas", { method: "POST", json: body });
      onSaved(saved);
    } catch (e) {
      handleFormError(e, setError);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{cita ? "Editar cita" : "Nueva cita"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" id="cita-form">
          <FormField label="Paciente *" htmlFor="paciente" error={errors.paciente?.message}>
            <Controller
              control={control}
              name="paciente"
              render={({ field }) => (
                <PacientePicker id="paciente" value={field.value} onChange={field.onChange} invalid={!!errors.paciente} />
              )}
            />
          </FormField>
          <FormField label="Médico *" htmlFor="medicoId" error={errors.medicoId?.message}>
            <NativeSelect id="medicoId" {...register("medicoId")}>
              <option value="">Selecciona…</option>
              {medicos.data?.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                  {m.especialidad ? ` — ${m.especialidad}` : ""}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Fecha *" htmlFor="fecha" error={errors.fecha?.message}>
              <Input id="fecha" type="date" {...register("fecha")} />
            </FormField>
            <FormField label="Hora *" htmlFor="hora" error={errors.hora?.message}>
              <Input id="hora" type="time" step={300} {...register("hora")} />
            </FormField>
            <FormField label="Duración" htmlFor="duracionMinutos">
              <NativeSelect id="duracionMinutos" {...register("duracionMinutos")}>
                {DURACIONES.map((d) => (
                  <option key={d} value={d}>
                    {d} min
                  </option>
                ))}
              </NativeSelect>
            </FormField>
          </div>
          <FormField label="Motivo" htmlFor="motivo" error={errors.motivo?.message}>
            <Input id="motivo" {...register("motivo")} />
          </FormField>
        </form>
        <DialogFooter>
          <Button type="submit" form="cita-form" disabled={isSubmitting}>
            {isSubmitting ? "Guardando…" : "Guardar cita"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
