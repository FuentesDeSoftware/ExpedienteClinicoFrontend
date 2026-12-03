"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { handleFormError } from "@/lib/form-errors";
import type { Receta, RecetaItem } from "@/lib/types";

const schema = z.object({
  items: z
    .array(
      z.object({
        medicamento: z.string().trim().min(1, "Requerido").max(200),
        dosis: z.string().trim().min(1, "Requerido").max(100),
        frecuencia: z.string().trim().min(1, "Requerido").max(100),
        duracion: z.string().max(100),
        indicaciones: z.string().max(255),
      }),
    )
    .min(1, "Agrega al menos un medicamento"),
  indicacionesGenerales: z.string(),
});
type FormValues = z.infer<typeof schema>;

export type RecetaPayload = { items: RecetaItem[]; indicacionesGenerales: string | null };

const ITEM_VACIO = { medicamento: "", dosis: "", frecuencia: "", duracion: "", indicaciones: "" };

export function RecetaForm({
  receta,
  onSubmit,
  onCancel,
}: {
  receta?: Receta;
  onSubmit: (payload: RecetaPayload) => Promise<unknown>;
  onCancel?: () => void;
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
      items: receta?.items.map((i) => ({ ...i, duracion: i.duracion ?? "", indicaciones: i.indicaciones ?? "" })) ?? [
        ITEM_VACIO,
      ],
      indicacionesGenerales: receta?.indicacionesGenerales ?? "",
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const submit = handleSubmit(async (v) => {
    try {
      await onSubmit({
        items: v.items.map((i) => ({ ...i, duracion: i.duracion || null, indicaciones: i.indicaciones || null })),
        indicacionesGenerales: v.indicacionesGenerales.trim() || null,
      });
    } catch (e) {
      handleFormError(e, setError);
    }
  });

  return (
    <form onSubmit={submit} className="grid gap-4">
      {fields.map((field, index) => {
        const e = errors.items?.[index];
        return (
          <div key={field.id} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-12">
            <FormField label="Medicamento *" htmlFor={`m-${index}`} error={e?.medicamento?.message} className="sm:col-span-4">
              <Input id={`m-${index}`} placeholder="Paracetamol 500 mg tabletas" {...register(`items.${index}.medicamento`)} />
            </FormField>
            <FormField label="Dosis *" htmlFor={`d-${index}`} error={e?.dosis?.message} className="sm:col-span-2">
              <Input id={`d-${index}`} placeholder="1 tableta" {...register(`items.${index}.dosis`)} />
            </FormField>
            <FormField label="Frecuencia *" htmlFor={`f-${index}`} error={e?.frecuencia?.message} className="sm:col-span-3">
              <Input id={`f-${index}`} placeholder="Cada 8 horas" {...register(`items.${index}.frecuencia`)} />
            </FormField>
            <FormField label="Duración" htmlFor={`du-${index}`} className="sm:col-span-3">
              <Input id={`du-${index}`} placeholder="5 días" {...register(`items.${index}.duracion`)} />
            </FormField>
            <FormField label="Indicaciones" htmlFor={`i-${index}`} className="sm:col-span-11">
              <Input id={`i-${index}`} placeholder="Tomar después de los alimentos" {...register(`items.${index}.indicaciones`)} />
            </FormField>
            <div className="flex items-end sm:col-span-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => remove(index)}
                disabled={fields.length === 1}
                aria-label="Quitar medicamento"
              >
                <Trash2 />
              </Button>
            </div>
          </div>
        );
      })}
      {errors.items?.root?.message && <p className="text-xs text-destructive">{errors.items.root.message}</p>}
      <div>
        <Button type="button" variant="outline" size="sm" onClick={() => append(ITEM_VACIO)}>
          <Plus /> Agregar medicamento
        </Button>
      </div>
      <FormField label="Indicaciones generales" htmlFor="indicacionesGenerales">
        <Textarea id="indicacionesGenerales" rows={2} {...register("indicacionesGenerales")} />
      </FormField>
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : "Guardar receta"}
        </Button>
      </div>
    </form>
  );
}
