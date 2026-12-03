import { NextResponse } from "next/server";
import { BACKEND_URL, SESSION_COOKIE } from "@/lib/session";

/** Inicia sesión: valida contra Spring Boot y guarda el JWT en una cookie httpOnly. */
export async function POST(request: Request) {
  const credentials = await request.json();
  const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  }).catch(() => null);

  if (!res) {
    return NextResponse.json({ message: "No se pudo conectar con el servidor" }, { status: 503 });
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    return NextResponse.json({ message: body.message ?? "Error al iniciar sesión" }, { status: res.status });
  }

  const response = NextResponse.json(body.usuario);
  response.cookies.set(SESSION_COOKIE, body.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: body.expiresIn,
  });
  return response;
}

/** Cierra sesión borrando la cookie. */
export async function DELETE() {
  const response = new NextResponse(null, { status: 204 });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
