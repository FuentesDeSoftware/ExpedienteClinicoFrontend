"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Plus, Users } from "lucide-react";
import Link from "next/link";
import { EstadoCitaBadge } from "@/components/estado-cita-badge";
import { PageHeader } from "@/components/page-header";
import { EmptyState, ErrorState, LoadingRows } from "@/components/states";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useMe } from "@/hooks/use-me";
import { api } from "@/lib/api";
import { formatHora } from "@/lib/format";
import type { Cita, Page, Paciente } from "@/lib/types";

export default function InicioPage() {
  const { data: me } = useMe();
  const pacientes = useQuery({
    queryKey: ["pacientes", "total"],
    queryFn: () => api<Page<Paciente>>("/pacientes?size=1"),
  });
  const citasHoy = useQuery({
    queryKey: ["citas", "hoy", me?.rol === "MEDICO" ? me.id : null],
    // Un médico ve solo su agenda; los demás roles ven la de todos
    queryFn: () => api<Cita[]>(me?.rol === "MEDICO" ? `/citas?medicoId=${me.id}` : "/citas"),
    enabled: !!me,
  });
  const activas = citasHoy.data?.filter((c) => c.estado !== "CANCELADA") ?? [];

  return (
    <>
      <PageHeader
        title={me ? `Hola, ${me.nombre}` : "Inicio"}
        description={new Intl.DateTimeFormat("es-MX", { dateStyle: "full" }).format(new Date())}
      >
        <Link href="/pacientes/nuevo" className={buttonVariants({ variant: "outline" })}>
          <Plus /> Nuevo paciente
        </Link>
        <Link href="/citas" className={buttonVariants()}>
          <CalendarDays /> Agenda
        </Link>
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Pacientes registrados" value={pacientes.data?.totalElements} icon={Users} />
        <StatCard
          title={me?.rol === "MEDICO" ? "Mis citas de hoy" : "Citas de hoy"}
          value={citasHoy.data ? activas.length : undefined}
          icon={CalendarDays}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Agenda de hoy</CardTitle>
          <CardDescription>Citas programadas para el día de hoy</CardDescription>
        </CardHeader>
        <CardContent>
          {citasHoy.isPending ? (
            <LoadingRows />
          ) : citasHoy.isError ? (
            <ErrorState error={citasHoy.error} />
          ) : citasHoy.data.length === 0 ? (
            <EmptyState>No hay citas para hoy.</EmptyState>
          ) : (
            <ul className="divide-y">
              {citasHoy.data.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="flex items-center gap-4">
                    <span className="w-20 font-mono text-sm tabular-nums">{formatHora(c.fechaHora)}</span>
                    <div>
                      <Link href={`/pacientes/${c.pacienteId}`} className="font-medium hover:underline">
                        {c.pacienteNombre}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {c.motivo || "Sin motivo"} · {c.medicoNombre}
                      </p>
                    </div>
                  </div>
                  <EstadoCitaBadge estado={c.estado} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function StatCard({ title, value, icon: Icon }: { title: string; value?: number; icon: typeof Users }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-5" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-semibold tabular-nums">{value ?? "—"}</p>
        </div>
      </CardContent>
    </Card>
  );
}
