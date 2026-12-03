"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toNumber } from "@/lib/api";
import { handleFormError } from "@/lib/form-errors";
import type { Consulta } from "@/lib/types";

/** Valida un número opcional escrito como texto dentro de un rango. */
const numero = (min: number, max: number, entero = false) =>
  z
    .string()
    .trim()
    .refine((v) => {
      if (v === "") return true;
      const n = Number(v);
      return !Number.isNaN(n) && n >= min && n <= max && (!entero || Number.isInteger(n));
    }, `Valor entre ${min} y ${max}`);

const schema = z.object({
  motivo: z.string().trim().min(1, "Requerido").max(255),
  padecimientoActual: z.string(),
  peso: numero(0.5, 400),
  talla: numero(20, 260),
  presionArterial: z.string().trim().regex(/^$|^\d{2,3}\/\d{2,3}$/, "Formato: 120/80"),
  frecuenciaCardiaca: numero(20, 250, true),
  frecuenciaRespiratoria: numero(5, 80, true),
  temperatura: numero(30, 45),
  saturacionOxigeno: numero(50, 100, true),
  exploracionFisica: z.string(),
  diagnostico: z.string().trim().min(1, "Requerido"),
  tratamiento: z.string(),
  notas: z.string(),
});
type FormValues = z.infer<typeof schema>;

/** Cuerpo que espera el backend (POST /pacientes/{id}/consultas y PUT /consultas/{id}). */
export type ConsultaPayload = Omit<
  Consulta,
  "id" | "pacienteId" | "pacienteNombre" | "medicoId" | "medicoNombre" | "fecha" | "imc" | "recetaId"
>;

const SIGNOS: { name: keyof FormValues; label: string; unidad: string; placeholder: string }[] = [
  { name: "peso", label: "Peso", unidad: "kg", placeholder: "70" },
  { name: "talla", label: "Talla", unidad: "cm", placeholder: "170" },
  { name: "presionArterial", label: "Presión arterial", unidad: "mmHg", placeholder: "120/80" },
  { name: "frecuenciaCardiaca", label: "Frec. cardiaca", unidad: "lpm", placeholder: "75" },
  { name: "frecuenciaRespiratoria", label: "Frec. respiratoria", unidad: "rpm", placeholder: "16" },
  { name: "temperatura", label: "Temperatura", unidad: "°C", placeholder: "36.5" },
  { name: "saturacionOxigeno", label: "SpO₂", unidad: "%", placeholder: "98" },
];

const str = (v: string | number | null | undefined) => (v === null || v === undefined ? "" : String(v));

export function ConsultaForm({
  consulta,
  onSubmit,
  onCancel,
  submitLabel = "Guardar consulta",
}: {
  consulta?: Consulta;
  onSubmit: (payload: ConsultaPayload) => Promise<unknown>;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      motivo: str(consulta?.motivo),
      padecimientoActual: str(consulta?.padecimientoActual),
      peso: str(consulta?.peso),
      talla: str(consulta?.talla),
      presionArterial: str(consulta?.presionArterial),
      frecuenciaCardiaca: str(consulta?.frecuenciaCardiaca),
      frecuenciaRespiratoria: str(consulta?.frecuenciaRespiratoria),
      temperatura: str(consulta?.temperatura),
      saturacionOxigeno: str(consulta?.saturacionOxigeno),
      exploracionFisica: str(consulta?.exploracionFisica),
      diagnostico: str(consulta?.diagnostico),
      tratamiento: str(consulta?.tratamiento),
      notas: str(consulta?.notas),
    },
  });

  const peso = toNumber(useWatch({ control, name: "peso" }));
  const talla = toNumber(useWatch({ control, name: "talla" }));
  const imc = peso && talla ? (peso / (talla / 100) ** 2).toFixed(1) : null;

  const submit = handleSubmit(async (v) => {
    const texto = (s: string) => (s.trim() === "" ? null : s.trim());
    try {
      await onSubmit({
        motivo: v.motivo,
        padecimientoActual: texto(v.padecimientoActual),
        peso: toNumber(v.peso),
        talla: toNumber(v.talla),
        presionArterial: texto(v.presionArterial),
        frecuenciaCardiaca: toNumber(v.frecuenciaCardiaca),
        frecuenciaRespiratoria: toNumber(v.frecuenciaRespiratoria),
        temperatura: toNumber(v.temperatura),
        saturacionOxigeno: toNumber(v.saturacionOxigeno),
        exploracionFisica: texto(v.exploracionFisica),
        diagnostico: v.diagnostico,
        tratamiento: texto(v.tratamiento),
        notas: texto(v.notas),
      });
    } catch (e) {
      handleFormError(e, setError);
    }
  });

  return (
    <form onSubmit={submit} className="grid gap-6">
      <div className="grid gap-4">
        <FormField label="Motivo de consulta *" htmlFor="motivo" error={errors.motivo?.message}>
          <Input id="motivo" {...register("motivo")} aria-invalid={!!errors.motivo} />
        </FormField>
        <FormField label="Padecimiento actual" htmlFor="padecimientoActual">
          <Textarea id="padecimientoActual" rows={3} {...register("padecimientoActual")} />
        </FormField>
      </div>

      <fieldset>
        <legend className="mb-3 text-sm font-medium text-muted-foreground">
          Signos vitales {imc && <span className="ml-2 font-normal">· IMC calculado: {imc}</span>}
        </legend>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {SIGNOS.map((s) => (
            <FormField key={s.name} label={`${s.label} (${s.unidad})`} htmlFor={s.name} error={errors[s.name]?.message}>
              <Input
                id={s.name}
                inputMode={s.name === "presionArterial" ? "text" : "decimal"}
                placeholder={s.placeholder}
                {...register(s.name)}
                aria-invalid={!!errors[s.name]}
              />
            </FormField>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4">
        <FormField label="Exploración física" htmlFor="exploracionFisica">
          <Textarea id="exploracionFisica" rows={3} {...register("exploracionFisica")} />
        </FormField>
        <FormField label="Diagnóstico *" htmlFor="diagnostico" error={errors.diagnostico?.message}>
          <Textarea id="diagnostico" rows={2} {...register("diagnostico")} aria-invalid={!!errors.diagnostico} />
        </FormField>
        <FormField label="Plan / tratamiento" htmlFor="tratamiento">
          <Textarea id="tratamiento" rows={3} {...register("tratamiento")} />
        </FormField>
        <FormField label="Notas" htmlFor="notas">
          <Textarea id="notas" rows={2} {...register("notas")} />
        </FormField>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
