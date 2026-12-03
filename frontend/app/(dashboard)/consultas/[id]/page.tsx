"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Download, Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConsultaForm } from "@/components/consulta-form";
import { PageHeader } from "@/components/page-header";
import { RecetaForm } from "@/components/receta-form";
import { EmptyState, ErrorState, LoadingRows } from "@/components/states";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useMe } from "@/hooks/use-me";
import { api } from "@/lib/api";
import { formatFechaHora } from "@/lib/format";
import type { Consulta, Receta } from "@/lib/types";

export default function ConsultaPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const [editando, setEditando] = useState(false);
  const [editandoReceta, setEditandoReceta] = useState(false);

  const consulta = useQuery({
    queryKey: ["consulta", Number(id)],
    queryFn: () => api<Consulta>(`/consultas/${id}`),
  });
  const recetaId = consulta.data?.recetaId;
  const receta = useQuery({
    queryKey: ["receta", "consulta", Number(id)],
    queryFn: () => api<Receta>(`/consultas/${id}/receta`),
    enabled: !!recetaId,
  });

  if (consulta.isPending) return <LoadingRows rows={8} />;
  if (consulta.isError) return <ErrorState error={consulta.error} />;
  const c = consulta.data;
  const puedeEditar = me?.rol === "ADMIN" || me?.id === c.medicoId;

  const signos = [
    ["Peso", c.peso, "kg"],
    ["Talla", c.talla, "cm"],
    ["IMC", c.imc, ""],
    ["Presión arterial", c.presionArterial, "mmHg"],
    ["Frec. cardiaca", c.frecuenciaCardiaca, "lpm"],
    ["Frec. respiratoria", c.frecuenciaRespiratoria, "rpm"],
    ["Temperatura", c.temperatura, "°C"],
    ["SpO₂", c.saturacionOxigeno, "%"],
  ] as const;

  async function guardarReceta(payload: unknown) {
    const r = await api<Receta>(`/consultas/${id}/receta`, { method: "PUT", json: payload });
    queryClient.setQueryData(["receta", "consulta", Number(id)], r);
    await queryClient.invalidateQueries({ queryKey: ["consulta", Number(id)] });
    await queryClient.invalidateQueries({ queryKey: ["recetas", c.pacienteId] });
    await queryClient.invalidateQueries({ queryKey: ["consultas", c.pacienteId] });
    setEditandoReceta(false);
    toast.success("Receta guardada");
  }

  return (
    <>
      <Link
        href={`/pacientes/${c.pacienteId}`}
        className={buttonVariants({ variant: "ghost", size: "sm", className: "mb-2 -ml-2" })}
      >
        <ArrowLeft /> {c.pacienteNombre}
      </Link>
      <PageHeader title={c.motivo} description={`${formatFechaHora(c.fecha)} · ${c.medicoNombre}`}>
        {puedeEditar && !editando && (
          <Button variant="outline" onClick={() => setEditando(true)}>
            <Pencil /> Editar nota
          </Button>
        )}
      </PageHeader>

      <div className="grid gap-6">
        <Card>
          <CardContent>
            {editando ? (
              <ConsultaForm
                consulta={c}
                onCancel={() => setEditando(false)}
                onSubmit={async (payload) => {
                  const actualizada = await api<Consulta>(`/consultas/${id}`, { method: "PUT", json: payload });
                  queryClient.setQueryData(["consulta", Number(id)], actualizada);
                  await queryClient.invalidateQueries({ queryKey: ["consultas", c.pacienteId] });
                  setEditando(false);
                  toast.success("Consulta actualizada");
                }}
              />
            ) : (
              <div className="grid gap-6">
                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {signos.map(([label, value, unidad]) => (
                    <div key={label} className="rounded-lg bg-muted/60 p-3">
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="font-medium tabular-nums">
                        {value ?? "—"} {value != null && unidad}
                      </dd>
                    </div>
                  ))}
                </dl>
                <Seccion titulo="Padecimiento actual" texto={c.padecimientoActual} />
                <Seccion titulo="Exploración física" texto={c.exploracionFisica} />
                <Seccion titulo="Diagnóstico" texto={c.diagnostico} destacado />
                <Seccion titulo="Plan / tratamiento" texto={c.tratamiento} />
                <Seccion titulo="Notas" texto={c.notas} />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Receta médica</CardTitle>
            {recetaId && !editandoReceta && (
              <CardAction className="flex gap-2">
                {puedeEditar && (
                  <Button variant="outline" size="sm" disabled={!receta.data} onClick={() => setEditandoReceta(true)}>
                    <Pencil /> Editar
                  </Button>
                )}
                <a
                  href={`/api/backend/recetas/${recetaId}/pdf`}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ size: "sm" })}
                >
                  <Download /> Descargar PDF
                </a>
              </CardAction>
            )}
          </CardHeader>
          <CardContent>
            {editandoReceta ? (
              <RecetaForm receta={receta.data} onSubmit={guardarReceta} onCancel={() => setEditandoReceta(false)} />
            ) : !recetaId ? (
              <div className="grid gap-3">
                <EmptyState>Esta consulta no tiene receta.</EmptyState>
                {puedeEditar && (
                  <div>
                    <Button onClick={() => setEditandoReceta(true)}>
                      <Plus /> Crear receta
                    </Button>
                  </div>
                )}
              </div>
            ) : receta.isPending ? (
              <LoadingRows />
            ) : receta.isError ? (
              <ErrorState error={receta.error} />
            ) : (
              <div className="grid gap-3">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Medicamento</TableHead>
                      <TableHead>Dosis</TableHead>
                      <TableHead>Frecuencia</TableHead>
                      <TableHead>Duración</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {receta.data.items.map((i, idx) => (
                      <TableRow key={idx}>
                        <TableCell>
                          <p className="font-medium">{i.medicamento}</p>
                          {i.indicaciones && <p className="text-xs text-muted-foreground">{i.indicaciones}</p>}
                        </TableCell>
                        <TableCell>{i.dosis}</TableCell>
                        <TableCell>{i.frecuencia}</TableCell>
                        <TableCell>{i.duracion ?? "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {receta.data.indicacionesGenerales && (
                  <p className="text-sm">
                    <span className="text-muted-foreground">Indicaciones generales:</span>{" "}
                    {receta.data.indicacionesGenerales}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function Seccion({ titulo, texto, destacado }: { titulo: string; texto: string | null; destacado?: boolean }) {
  if (!texto) return null;
  return (
    <section>
      <h3 className="mb-1 text-sm font-medium text-muted-foreground">{titulo}</h3>
      <p className={destacado ? "font-medium whitespace-pre-line" : "whitespace-pre-line"}>{texto}</p>
    </section>
  );
}
