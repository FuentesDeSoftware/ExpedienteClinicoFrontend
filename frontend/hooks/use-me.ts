"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Rol, Usuario } from "@/lib/types";

/** Usuario autenticado actual. */
export function useMe() {
  return useQuery({ queryKey: ["me"], queryFn: () => api<Usuario>("/auth/me"), staleTime: Infinity });
}

/** true si el usuario actual tiene alguno de los roles indicados. */
export function useHasRole(...roles: Rol[]) {
  const { data } = useMe();
  return data ? roles.includes(data.rol) : false;
}
