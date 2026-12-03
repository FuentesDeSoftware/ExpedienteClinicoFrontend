import type { NextRequest } from "next/server";
import { BACKEND_URL, SESSION_COOKIE } from "@/lib/session";

// Reenvía /api/backend/* a {BACKEND_URL}/api/* agregando el token de la cookie.
async function forward(request: NextRequest, ctx: RouteContext<"/api/backend/[...path]">) {
  const { path } = await ctx.params;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const url = `${BACKEND_URL}/api/${path.join("/")}${request.nextUrl.search}`;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const res = await fetch(url, {
    method: request.method,
    headers,
    body: hasBody ? await request.text() : undefined,
    cache: "no-store",
  }).catch(() => null);

  if (!res) {
    return Response.json({ message: "No se pudo conectar con el servidor" }, { status: 503 });
  }

  const responseHeaders = new Headers();
  for (const name of ["content-type", "content-disposition"]) {
    const value = res.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  return new Response(res.body, { status: res.status, headers: responseHeaders });
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
