// Cliente HTTP del navegador. Todas las llamadas pasan por /api/backend (route handler de Next),
// que agrega el token JWT guardado en una cookie httpOnly y las reenvía a Spring Boot.

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string> | null,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(`/api/backend${path}`, {
    ...rest,
    headers: {
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });

  if (res.status === 401) {
    // Sesión expirada: se borra la cookie (si no, el proxy devolvería al usuario a "/") y se va al login
    await fetch("/api/session", { method: "DELETE" });
    window.location.replace("/login");
    throw new ApiError(401, "Sesión expirada");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.message ?? `Error ${res.status}`, body?.fields);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json();
}

/** Convierte "" en null antes de enviar al backend. */
export function emptyToNull<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, v === "" ? null : v])) as T;
}

/** Convierte un campo numérico de formulario ("" o "12.5") a number | null. */
export function toNumber(value: string | undefined | null): number | null {
  if (value === undefined || value === null || value.trim() === "") return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Ocurrió un error inesperado";
}
