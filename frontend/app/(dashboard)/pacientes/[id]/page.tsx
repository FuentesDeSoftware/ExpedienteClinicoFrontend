"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Printer, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { CitasTab } from "@/components/paciente/citas-tab";
import { ConsultasTab } from "@/components/paciente/consultas-tab";
import { ExpedienteTab } from "@/components/paciente/expediente-tab";
import { RecetasTab } from "@/components/paciente/recetas-tab";
import { PacienteForm } from "@/components/paciente-form";
import { ErrorState, LoadingRows } from "@/components/states";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMe } from "@/hooks/use-me";
import { api, errorMessage } from "@/lib/api";
import { formatFecha, SEXO_LABEL } from "@/lib/format";
import type { Paciente } from "@/lib/types";

export default function PacientePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const esClinico = me?.rol === "ADMIN" || me?.rol === "MEDICO";
  const esAdmin = me?.rol === "ADMIN";

  const { data: paciente, isPending, isError, error } = useQuery({
    queryKey: ["paciente", Number(id)],
    queryFn: () => api<Paciente>(`/pacientes/${id}`),
  });

  const eliminar = useMutation({
    mutationFn: () => api<void>(`/pacientes/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["pacientes"] });
      toast.success("Paciente dado de baja");
      router.push("/pacientes");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  // Se espera también al usuario: la pestaña inicial depende de su rol
  if (isPending || !me) return <LoadingRows rows={6} />;
  if (isError) return <ErrorState error={error} />;

  return (
    <>
      <PageHeader
        title={paciente.nombreCompleto}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span>
              {paciente.edad} años · {SEXO_LABEL[paciente.sexo]} · Nac. {formatFecha(paciente.fechaNacimiento)}
            </span>
            {paciente.tipoSangre && <Badge variant="outline">{paciente.tipoSangre}</Badge>}
            {paciente.curp && <Badge variant="secondary" className="font-mono">{paciente.curp}</Badge>}
          </span>
        }
      >
        {esClinico && (
          <a
            href={`/api/backend/reportes/pacientes/${id}/expediente`}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: "outline" })}
          >
            <Printer /> Imprimir expediente
          </a>
        )}
        {esClinico && (
          <Link href={`/pacientes/${id}/consultas/nueva`} className={buttonVariants()}>
            <Plus /> Nueva consulta
          </Link>
        )}
        {esAdmin && (
          <Button
            variant="destructive"
            disabled={eliminar.isPending}
            onClick={() => {
              if (confirm(`¿Dar de baja a ${paciente.nombreCompleto}? Su historial se conserva.`)) eliminar.mutate();
            }}
          >
            <Trash2 /> Dar de baja
          </Button>
        )}
      </PageHeader>

      <Tabs defaultValue={esClinico ? "expediente" : "datos"}>
        <TabsList className="mb-4 flex-wrap">
          {esClinico && <TabsTrigger value="expediente">Expediente</TabsTrigger>}
          {esClinico && <TabsTrigger value="consultas">Consultas</TabsTrigger>}
          {esClinico && <TabsTrigger value="recetas">Recetas</TabsTrigger>}
          <TabsTrigger value="citas">Citas</TabsTrigger>
          <TabsTrigger value="datos">Datos generales</TabsTrigger>
        </TabsList>
        <Card>
          <CardContent>
            {esClinico && (
              <>
                <TabsContent value="expediente">
                  <ExpedienteTab paciente={paciente} />
                </TabsContent>
                <TabsContent value="consultas">
                  <ConsultasTab pacienteId={paciente.id} />
                </TabsContent>
                <TabsContent value="recetas">
                  <RecetasTab pacienteId={paciente.id} />
                </TabsContent>
              </>
            )}
            <TabsContent value="citas">
              <CitasTab pacienteId={paciente.id} />
            </TabsContent>
            <TabsContent value="datos">
              <PacienteForm
                key={paciente.id}
                paciente={paciente}
                onSubmit={async (values) => {
                  const actualizado = await api<Paciente>(`/pacientes/${id}`, { method: "PUT", json: values });
                  queryClient.setQueryData(["paciente", Number(id)], actualizado);
                  await queryClient.invalidateQueries({ queryKey: ["pacientes"] });
                  toast.success("Datos actualizados");
                }}
              />
            </TabsContent>
          </CardContent>
        </Card>
      </Tabs>
    </>
  );
}
