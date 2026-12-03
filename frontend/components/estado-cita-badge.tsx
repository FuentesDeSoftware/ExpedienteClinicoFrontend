import { Badge } from "@/components/ui/badge";
import { ESTADO_CITA_LABEL } from "@/lib/format";
import type { EstadoCita } from "@/lib/types";
import { cn } from "@/lib/utils";

const COLORS: Record<EstadoCita, string> = {
  PROGRAMADA: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  CONFIRMADA: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  ATENDIDA: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  CANCELADA: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
};

export function EstadoCitaBadge({ estado }: { estado: EstadoCita }) {
  return <Badge className={cn("border-transparent", COLORS[estado])}>{ESTADO_CITA_LABEL[estado]}</Badge>;
}
