// Constantes de sesión compartidas por el proxy y los route handlers (solo servidor)
export const SESSION_COOKIE = "expedientes_token";
export const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8080";
