import { Suspense } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { LoadingRows } from "@/components/states";

// Las páginas leen la URL (usePathname, useParams), así que con Cache Components
// necesitan un <Suspense>: el resto del layout se prerenderiza y lo dinámico llega después.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <Suspense fallback={<aside className="w-full border-b bg-sidebar md:h-screen md:w-60 md:border-r" />}>
        <AppSidebar />
      </Suspense>
      <main className="min-w-0 flex-1 p-4 md:p-8">
        <Suspense fallback={<LoadingRows rows={6} />}>{children}</Suspense>
      </main>
    </div>
  );
}
