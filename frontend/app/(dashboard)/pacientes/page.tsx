"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { EmptyState, ErrorState, LoadingRows } from "@/components/states";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";
import { SEXO_LABEL } from "@/lib/format";
import type { Page, Paciente } from "@/lib/types";

const PAGE_SIZE = 15;

export default function PacientesPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);

  // Espera 300 ms después de teclear antes de buscar
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim());
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["pacientes", { q, page }],
    queryFn: () =>
      api<Page<Paciente>>(`/pacientes?${new URLSearchParams({ q, page: String(page), size: String(PAGE_SIZE) })}`),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHeader title="Pacientes" description="Busca por nombre, apellidos o CURP">
        <Link href="/pacientes/nuevo" className={buttonVariants()}>
          <Plus /> Nuevo paciente
        </Link>
      </PageHeader>

      <div className="relative mb-4 max-w-md">
        <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar paciente…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-8"
          aria-label="Buscar paciente"
        />
      </div>

      <Card>
        <CardContent>
          {isPending ? (
            <LoadingRows rows={5} />
          ) : isError ? (
            <ErrorState error={error} />
          ) : data.content.length === 0 ? (
            <EmptyState>{q ? `No se encontraron pacientes para "${q}".` : "Aún no hay pacientes registrados."}</EmptyState>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead className="hidden sm:table-cell">CURP</TableHead>
                    <TableHead>Edad</TableHead>
                    <TableHead className="hidden md:table-cell">Sexo</TableHead>
                    <TableHead className="hidden md:table-cell">Teléfono</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.content.map((p) => (
                    <TableRow
                      key={p.id}
                      className="cursor-pointer"
                      onClick={() => router.push(`/pacientes/${p.id}`)}
                    >
                      <TableCell className="font-medium">
                        <Link href={`/pacientes/${p.id}`} onClick={(e) => e.stopPropagation()}>
                          {p.apellidos}, {p.nombre}
                        </Link>
                      </TableCell>
                      <TableCell className="hidden font-mono text-xs sm:table-cell">{p.curp ?? "—"}</TableCell>
                      <TableCell className="tabular-nums">{p.edad} años</TableCell>
                      <TableCell className="hidden md:table-cell">{SEXO_LABEL[p.sexo]}</TableCell>
                      <TableCell className="hidden md:table-cell">{p.telefono ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                <span>
                  {data.totalElements} paciente{data.totalElements === 1 ? "" : "s"}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setPage((p) => p - 1)}
                    disabled={page === 0}
                    aria-label="Página anterior"
                  >
                    <ChevronLeft />
                  </Button>
                  <span className="tabular-nums">
                    {page + 1} / {Math.max(data.totalPages, 1)}
                  </span>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page + 1 >= data.totalPages}
                    aria-label="Página siguiente"
                  >
                    <ChevronRight />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
}
