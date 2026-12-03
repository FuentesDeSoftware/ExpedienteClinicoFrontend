import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

// Chequeo optimista: sin cookie de sesión se redirige al login.
// La autorización real (roles, expiración del token) la hace Spring Boot.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (pathname.startsWith("/api/backend")) {
    return hasSession ? NextResponse.next() : NextResponse.json({ message: "No autenticado" }, { status: 401 });
  }
  if (pathname === "/login") {
    return hasSession ? NextResponse.redirect(new URL("/", request.url)) : NextResponse.next();
  }
  if (!hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/session|_next/static|_next/image|favicon.ico).*)"],
};
