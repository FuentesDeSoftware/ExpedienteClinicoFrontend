"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { ErrorState, LoadingRows } from "@/components/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UsuarioDialog } from "@/components/usuario-dialog";
import { useMe } from "@/hooks/use-me";
import { api } from "@/lib/api";
import { ROL_LABEL } from "@/lib/format";
import type { Usuario } from "@/lib/types";

export default function UsuariosPage() {
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const [dialog, setDialog] = useState<{ open: boolean; usuario: Usuario | null; key: number }>({
    open: false,
    usuario: null,
    key: 0,
  });
  // Cada apertura usa un key nuevo para que el formulario empiece limpio
  const abrirDialogo = (usuario: Usuario | null) => setDialog((d) => ({ open: true, usuario, key: d.key + 1 }));
  const usuarios = useQuery({
    queryKey: ["usuarios"],
    queryFn: () => api<Usuario[]>("/usuarios"),
    enabled: me?.rol === "ADMIN",
  });

  if (me && me.rol !== "ADMIN") {
    return <ErrorState error={new Error("Solo los administradores pueden gestionar usuarios.")} />;
  }

  return (
    <>
      <PageHeader title="Usuarios" description="Cuentas de acceso al sistema y sus roles">
        <Button onClick={() => abrirDialogo(null)}>
          <Plus /> Nuevo usuario
        </Button>
      </PageHeader>
      <Card>
        <CardContent>
          {usuarios.isPending ? (
            <LoadingRows rows={4} />
          ) : usuarios.isError ? (
            <ErrorState error={usuarios.error} />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Usuario</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead className="hidden md:table-cell">Especialidad</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {usuarios.data.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.nombre}</TableCell>
                    <TableCell className="font-mono text-xs">{u.username}</TableCell>
                    <TableCell>{ROL_LABEL[u.rol]}</TableCell>
                    <TableCell className="hidden md:table-cell">{u.especialidad ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant={u.activo ? "secondary" : "outline"}>{u.activo ? "Activo" : "Inactivo"}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Editar ${u.nombre}`}
                        onClick={() => abrirDialogo(u)}
                      >
                        <Pencil />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      <UsuarioDialog
        key={dialog.key}
        open={dialog.open}
        usuario={dialog.usuario}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        onSaved={() => {
          queryClient.invalidateQueries({ queryKey: ["usuarios"] });
          queryClient.invalidateQueries({ queryKey: ["medicos"] });
          setDialog((d) => ({ ...d, open: false }));
          toast.success("Usuario guardado");
        }}
      />
    </>
  );
}
