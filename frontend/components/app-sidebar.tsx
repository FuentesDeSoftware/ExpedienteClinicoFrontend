"use client";

import { CalendarDays, LayoutDashboard, LogOut, Stethoscope, UserCog, Users } from "lucide-react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/hooks/use-me";
import { ROL_LABEL } from "@/lib/format";
import type { Rol } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV: { href: string; label: string; icon: typeof Users; roles: Rol[] }[] = [
  { href: "/", label: "Inicio", icon: LayoutDashboard, roles: ["ADMIN", "MEDICO", "RECEPCION"] },
  { href: "/pacientes", label: "Pacientes", icon: Users, roles: ["ADMIN", "MEDICO", "RECEPCION"] },
  { href: "/citas", label: "Citas", icon: CalendarDays, roles: ["ADMIN", "MEDICO", "RECEPCION"] },
  { href: "/usuarios", label: "Usuarios", icon: UserCog, roles: ["ADMIN"] },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: me } = useMe();

  async function logout() {
    await fetch("/api/session", { method: "DELETE" });
    queryClient.clear();
    router.replace("/login");
    router.refresh();
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <aside className="flex w-full shrink-0 flex-col border-b bg-sidebar md:h-screen md:w-60 md:border-r md:border-b-0 md:sticky md:top-0">
      <div className="flex items-center gap-2 px-4 py-4">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Stethoscope className="size-4" />
        </div>
        <span className="font-semibold">Expedientes</span>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-1 md:flex-col md:pb-0">
        {me &&
          NAV.filter((item) => item.roles.includes(me.rol)).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm whitespace-nowrap text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                isActive(item.href) && "bg-sidebar-accent font-medium text-sidebar-accent-foreground",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
      </nav>
      <div className="hidden border-t p-4 md:block">
        {me ? (
          <>
            <p className="truncate text-sm font-medium">{me.nombre}</p>
            <p className="text-xs text-muted-foreground">{ROL_LABEL[me.rol]}</p>
          </>
        ) : (
          <Skeleton className="h-9 w-full" />
        )}
        <Button variant="outline" size="sm" className="mt-3 w-full" onClick={logout}>
          <LogOut /> Cerrar sesión
        </Button>
      </div>
      <Button variant="ghost" size="sm" className="mx-2 mb-2 self-end md:hidden" onClick={logout}>
        <LogOut /> Salir
      </Button>
    </aside>
  );
}
