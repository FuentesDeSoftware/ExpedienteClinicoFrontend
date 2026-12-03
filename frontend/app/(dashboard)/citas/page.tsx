"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronLeft, ChevronRight, Pencil, Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { CitaDialog } from "@/components/cita-dialog";
import { EstadoCitaBadge } from "@/components/estado-cita-badge";
import { NativeSelect } from "@/components/native-select";
import { PageHeader } from "@/components/page-header";
import { EmptyState, ErrorState, LoadingRows } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useMe } from "@/hooks/use-me";
import { api, errorMessage } from "@/lib/api";
import { formatHora, isoDate } from "@/lib/format";
import type { Cita, EstadoCita, Medico } from "@/lib/types";

function moverDia(fecha: string, dias: number) {
  const d = new Date(`${fecha}T00:00:00`);
  d.setDate(d.getDate() + dias);
  return isoDate(d);
}

export default function CitasPage() {
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const [fecha, setFecha] = useState(isoDate());
  // null = aún no elegido: un médico ve por defecto su propia agenda
  const [medicoFiltro, setMedicoFiltro] = useState<string | null>(null);
  const [dialog, setDialog] = useState<{ open: boolean; cita: Cita | null; key: number }>({
    open: false,
    cita: null,
    key: 0,
  });
  // Cada apertura usa un key nuevo para que el formulario empiece limpio
  const abrirDialogo = (cita: Cita | null) => setDialog((d) => ({ open: true, cita, key: d.key + 1 }));

  const medicoId = medicoFiltro ?? (me?.rol === "MEDICO" ? String(me.id) : "");
  const medicos = useQuery({ queryKey: ["medicos"], queryFn: () => api<Medico[]>("/usuarios/medicos") });
  const citas = useQuery({
    queryKey: ["citas", "dia", fecha, medicoId],
    queryFn: () =>
      api<Cita[]>(`/citas?${new URLSearchParams({ desde: fecha, hasta: fecha, ...(medicoId && { medicoId }) })}`),
    enabled: !!me,
  });

  const cambiarEstado = useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: EstadoCita }) =>
      api<Cita>(`/citas/${id}/estado`, { method: "PATCH", json: { estado } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["citas"] }),
    onError: (e) => toast.error(errorMessage(e)),
  });

  const esHoy = fecha === isoDate();
  const titulo = new Intl.DateTimeFormat("es-MX", { dateStyle: "full" }).format(new Date(`${fecha}T00:00:00`));

  return (
    <>
      <PageHeader title="Agenda de citas" description={<span className="inline-block first-letter:uppercase">{titulo}</span>}>
        <Button onClick={() => abrirDialogo(null)}>
          <Plus /> Nueva cita
        </Button>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button variant="outline" size="icon" onClick={() => setFecha(moverDia(fecha, -1))} aria-label="Día anterior">
          <ChevronLeft />
        </Button>
        <Input
          type="date"
          value={fecha}
          onChange={(e) => e.target.value && setFecha(e.target.value)}
          className="w-auto"
          aria-label="Fecha"
        />
        <Button variant="outline" size="icon" onClick={() => setFecha(moverDia(fecha, 1))} aria-label="Día siguiente">
          <ChevronRight />
        </Button>
        {!esHoy && (
          <Button variant="ghost" onClick={() => setFecha(isoDate())}>
            Hoy
          </Button>
        )}
        <NativeSelect
          value={medicoId}
          onChange={(e) => setMedicoFiltro(e.target.value)}
          className="w-auto min-w-48"
          aria-label="Filtrar por médico"
        >
          <option value="">Todos los médicos</option>
          {medicos.data?.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nombre}
            </option>
          ))}
        </NativeSelect>
      </div>

      <Card>
        <CardContent>
          {citas.isPending ? (
            <LoadingRows rows={4} />
          ) : citas.isError ? (
            <ErrorState error={citas.error} />
          ) : citas.data.length === 0 ? (
            <EmptyState>No hay citas para este día.</EmptyState>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Horario</TableHead>
                  <TableHead>Paciente</TableHead>
                  <TableHead className="hidden md:table-cell">Médico</TableHead>
                  <TableHead className="hidden lg:table-cell">Motivo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {citas.data.map((c) => {
                  const activa = c.estado === "PROGRAMADA" || c.estado === "CONFIRMADA";
                  return (
                    <TableRow key={c.id} className={c.estado === "CANCELADA" ? "opacity-60" : undefined}>
                      <TableCell className="font-mono text-xs tabular-nums">
                        {formatHora(c.fechaHora)} – {formatHora(c.fin)}
                      </TableCell>
                      <TableCell className="font-medium">
                        <Link href={`/pacientes/${c.pacienteId}`} className="hover:underline">
                          {c.pacienteNombre}
                        </Link>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{c.medicoNombre}</TableCell>
                      <TableCell className="hidden max-w-48 truncate lg:table-cell">{c.motivo ?? "—"}</TableCell>
                      <TableCell>
                        <EstadoCitaBadge estado={c.estado} />
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          {c.estado === "PROGRAMADA" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => cambiarEstado.mutate({ id: c.id, estado: "CONFIRMADA" })}
                            >
                              Confirmar
                            </Button>
                          )}
                          {activa && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                title="Marcar como atendida"
                                aria-label="Marcar como atendida"
                                onClick={() => cambiarEstado.mutate({ id: c.id, estado: "ATENDIDA" })}
                              >
                                <Check />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                title="Editar"
                                aria-label="Editar"
                                onClick={() => abrirDialogo(c)}
                              >
                                <Pencil />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                title="Cancelar cita"
                                aria-label="Cancelar cita"
                                className="text-destructive"
                                onClick={() => {
                                  if (confirm(`¿Cancelar la cita de ${c.pacienteNombre}?`)) {
                                    cambiarEstado.mutate({ id: c.id, estado: "CANCELADA" });
                                  }
                                }}
                              >
                                <X />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CitaDialog
        key={dialog.key}
        open={dialog.open}
        cita={dialog.cita}
        fechaInicial={fecha}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        onSaved={(cita) => {
          queryClient.invalidateQueries({ queryKey: ["citas"] });
          setDialog((d) => ({ ...d, open: false }));
          setFecha(cita.fechaHora.slice(0, 10));
          toast.success(dialog.cita ? "Cita actualizada" : "Cita agendada");
        }}
      />
    </>
  );
}
