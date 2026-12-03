const fecha = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium" });
const fechaHora = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" });
const hora = new Intl.DateTimeFormat("es-MX", { timeStyle: "short" });

// El backend envía fechas sin zona horaria ("2026-12-01T10:00:00"); se interpretan como hora local.
const parse = (s: string) => new Date(s.length === 10 ? `${s}T00:00:00` : s);

export const formatFecha = (s: string) => fecha.format(parse(s));
export const formatFechaHora = (s: string) => fechaHora.format(parse(s));
export const formatHora = (s: string) => hora.format(parse(s));

/** Fecha local en formato yyyy-MM-dd (para inputs type="date" y filtros). */
export function isoDate(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const ROL_LABEL = { ADMIN: "Administrador", MEDICO: "Médico", RECEPCION: "Recepción" } as const;
export const SEXO_LABEL = { FEMENINO: "Femenino", MASCULINO: "Masculino", OTRO: "Otro" } as const;
export const ESTADO_CITA_LABEL = {
  PROGRAMADA: "Programada",
  CONFIRMADA: "Confirmada",
  ATENDIDA: "Atendida",
  CANCELADA: "Cancelada",
} as const;
