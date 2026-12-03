"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/form-field";
import { NativeSelect } from "@/components/native-select";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { handleFormError } from "@/lib/form-errors";
import { ROL_LABEL } from "@/lib/format";
import type { Rol, Usuario } from "@/lib/types";

const schema = z.object({
  username: z.string().trim().min(3, "Mínimo 3 caracteres").max(50),
  nombre: z.string().trim().min(1, "Requerido").max(150),
  rol: z.enum(["ADMIN", "MEDICO", "RECEPCION"]),
  password: z.string().max(72),
  cedulaProfesional: z.string().max(30),
  especialidad: z.string().max(100),
  activo: z.boolean(),
});
type FormValues = z.infer<typeof schema>;

export function UsuarioDialog({
  open,
  onOpenChange,
  usuario,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  usuario: Usuario | null;
  onSaved: () => void;
}) {
  const editando = !!usuario;
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    // Al crear, la contraseña es obligatoria; al editar, vacía significa "no cambiarla"
    resolver: zodResolver(
      schema.refine((v) => (editando ? v.password === "" || v.password.length >= 6 : v.password.length >= 6), {
        path: ["password"],
        message: "Mínimo 6 caracteres",
      }),
    ),
    defaultValues: {
      username: usuario?.username ?? "",
      nombre: usuario?.nombre ?? "",
      rol: usuario?.rol ?? "MEDICO",
      password: "",
      cedulaProfesional: usuario?.cedulaProfesional ?? "",
      especialidad: usuario?.especialidad ?? "",
      activo: usuario?.activo ?? true,
    },
  });
  const rol = useWatch({ control, name: "rol" });

  const submit = handleSubmit(async (v) => {
    const comunes = {
      nombre: v.nombre,
      rol: v.rol,
      cedulaProfesional: v.rol === "MEDICO" ? v.cedulaProfesional || null : null,
      especialidad: v.rol === "MEDICO" ? v.especialidad || null : null,
    };
    try {
      if (editando) {
        await api(`/usuarios/${usuario.id}`, {
          method: "PUT",
          json: { ...comunes, activo: v.activo, password: v.password || null },
        });
      } else {
        await api("/usuarios", { method: "POST", json: { ...comunes, username: v.username, password: v.password } });
      }
      onSaved();
    } catch (e) {
      handleFormError(e, setError);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editando ? "Editar usuario" : "Nuevo usuario"}</DialogTitle>
        </DialogHeader>
        <form id="usuario-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <FormField label="Usuario *" htmlFor="username" error={errors.username?.message}>
            <Input id="username" disabled={editando} autoComplete="off" {...register("username")} />
          </FormField>
          <FormField
            label={editando ? "Nueva contraseña" : "Contraseña *"}
            htmlFor="password"
            error={errors.password?.message}
          >
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder={editando ? "Dejar vacío para no cambiar" : ""}
              {...register("password")}
            />
          </FormField>
          <FormField label="Nombre completo *" htmlFor="nombre" error={errors.nombre?.message} className="sm:col-span-2">
            <Input id="nombre" {...register("nombre")} />
          </FormField>
          <FormField label="Rol *" htmlFor="rol" error={errors.rol?.message}>
            <NativeSelect id="rol" {...register("rol")}>
              {(Object.keys(ROL_LABEL) as Rol[]).map((r) => (
                <option key={r} value={r}>
                  {ROL_LABEL[r]}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          {editando && (
            <label className="flex items-center gap-2 self-end pb-2 text-sm">
              <input type="checkbox" className="size-4" {...register("activo")} /> Usuario activo
            </label>
          )}
          {rol === "MEDICO" && (
            <>
              <FormField label="Cédula profesional" htmlFor="cedulaProfesional" error={errors.cedulaProfesional?.message}>
                <Input id="cedulaProfesional" {...register("cedulaProfesional")} />
              </FormField>
              <FormField label="Especialidad" htmlFor="especialidad" error={errors.especialidad?.message}>
                <Input id="especialidad" {...register("especialidad")} />
              </FormField>
            </>
          )}
        </form>
        <DialogFooter>
          <Button type="submit" form="usuario-form" disabled={isSubmitting}>
            {isSubmitting ? "Guardando…" : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
