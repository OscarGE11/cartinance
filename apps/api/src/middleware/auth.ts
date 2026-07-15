import { Elysia } from "elysia";
import { unauthorized } from "../lib/errors";

export const authMiddleware = new Elysia({ name: "auth-middleware" }).derive(
  { as: "scoped" },
  async ({ jwt, request }) => {
    const authHeader = request.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      throw unauthorized("Token no proporcionado");
    }

    const token = authHeader.slice(7);
    const payload = await jwt.verify(token);

    if (!payload || typeof payload.sub !== "string") {
      throw unauthorized("Token inválido o expirado");
    }

    return { userId: payload.sub };
  },
);
