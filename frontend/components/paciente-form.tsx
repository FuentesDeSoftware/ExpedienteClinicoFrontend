"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/form-field";
import { NativeSelect } from "@/components/native-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { emptyToNull } from "@/lib/api";
import { handleFormError } from "@/lib/form-errors";
import { isoDate, SEXO_LABEL } from "@/lib/format";
import type { Paciente } from "@/lib/types";

const schema = z.object({
  nombre: z.string().trim().min(1, "Requerido").max(100),
  apellidos: z.string().trim().min(1, "Requerido").max(150),
  curp: z
    .string()
    .trim()
    .regex(/^$|^[A-Za-z]{4}\d{6}[HMXhmx][A-Za-z]{5}[A-Za-z0-9]\d$/, "CURP inválida (18 caracteres)"),
  fechaNacimiento: z
    .string()
    .min(1, "Requerido")
    .refine((v) => v < isoDate(), "Debe ser una fecha pasada"),
  sexo: z.enum(["FEMENINO", "MASCULINO", "OTRO"], { message: "Requerido" }),
  tipoSangre: z.string(),
  telefono: z.string().max(20),
  email: z.union([z.literal(""), z.email("Correo inválido")]),
  direccion: z.string().max(255),
  contactoEmergenciaNombre: z.string().max(150),
  contactoEmergenciaTelefono: z.string().max(20),
});
export type PacienteFormValues = z.infer<typeof schema>;

const TIPOS_SANGRE = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export function PacienteForm({
  paciente,
  onSubmit,
  submitLabel = "Guardar",
}: {
  paciente?: Paciente;
  onSubmit: (values: PacienteFormValues) => Promise<unknown>;
  submitLabel?: string;
}) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PacienteFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nombre: paciente?.nombre ?? "",
      apellidos: paciente?.apellidos ?? "",
      curp: paciente?.curp ?? "",
      fechaNacimiento: paciente?.fechaNacimiento ?? "",
      sexo: paciente?.sexo,
      tipoSangre: paciente?.tipoSangre ?? "",
      telefono: paciente?.telefono ?? "",
      email: paciente?.email ?? "",
      direccion: paciente?.direccion ?? "",
      contactoEmergenciaNombre: paciente?.contactoEmergenciaNombre ?? "",
      contactoEmergenciaTelefono: paciente?.contactoEmergenciaTelefono ?? "",
    },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(emptyToNull({ ...values, curp: values.curp.toUpperCase() }));
    } catch (e) {
      handleFormError(e, setError);
    }
  });

  return (
    <form onSubmit={submit} className="grid gap-6">
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-medium text-muted-foreground">Datos personales</legend>
        <FormField label="Nombre(s) *" htmlFor="nombre" error={errors.nombre?.message}>
          <Input id="nombre" {...register("nombre")} aria-invalid={!!errors.nombre} />
        </FormField>
        <FormField label="Apellidos *" htmlFor="apellidos" error={errors.apellidos?.message}>
          <Input id="apellidos" {...register("apellidos")} aria-invalid={!!errors.apellidos} />
        </FormField>
        <FormField label="Fecha de nacimiento *" htmlFor="fechaNacimiento" error={errors.fechaNacimiento?.message}>
          <Input id="fechaNacimiento" type="date" max={isoDate()} {...register("fechaNacimiento")} />
        </FormField>
        <FormField label="Sexo *" htmlFor="sexo" error={errors.sexo?.message}>
          <NativeSelect id="sexo" {...register("sexo")} defaultValue={paciente?.sexo ?? ""}>
            <option value="" disabled>
              Selecciona…
            </option>
            {Object.entries(SEXO_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </FormField>
        <FormField label="CURP" htmlFor="curp" error={errors.curp?.message}>
          <Input id="curp" className="uppercase" maxLength={18} {...register("curp")} />
        </FormField>
        <FormField label="Tipo de sangre" htmlFor="tipoSangre" error={errors.tipoSangre?.message}>
          <NativeSelect id="tipoSangre" {...register("tipoSangre")}>
            <option value="">Desconocido</option>
            {TIPOS_SANGRE.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </NativeSelect>
        </FormField>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-medium text-muted-foreground">Contacto</legend>
        <FormField label="Teléfono" htmlFor="telefono" error={errors.telefono?.message}>
          <Input id="telefono" type="tel" {...register("telefono")} />
        </FormField>
        <FormField label="Correo electrónico" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" {...register("email")} />
        </FormField>
        <FormField label="Dirección" htmlFor="direccion" error={errors.direccion?.message} className="sm:col-span-2">
          <Input id="direccion" {...register("direccion")} />
        </FormField>
        <FormField
          label="Contacto de emergencia"
          htmlFor="contactoEmergenciaNombre"
          error={errors.contactoEmergenciaNombre?.message}
        >
          <Input id="contactoEmergenciaNombre" {...register("contactoEmergenciaNombre")} />
        </FormField>
        <FormField
          label="Teléfono de emergencia"
          htmlFor="contactoEmergenciaTelefono"
          error={errors.contactoEmergenciaTelefono?.message}
        >
          <Input id="contactoEmergenciaTelefono" type="tel" {...register("contactoEmergenciaTelefono")} />
        </FormField>
      </fieldset>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
