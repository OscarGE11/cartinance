import { cors } from "@elysiajs/cors";
import { jwt } from "@elysiajs/jwt";
import { Elysia } from "elysia";
import { ZodError } from "zod";
import { AppError } from "./lib/errors";
import { withMeta } from "./lib/utils";
import {
  authController,
  authProtectedController,
} from "./modules/auth/auth.controller";
import { maintenanceController } from "./modules/maintenance/maintenance.controller";
import { vehiclesController } from "./modules/vehicles/vehicles.controller";
import { authMiddleware } from "./middleware/auth";

const JWT_SECRET =
  process.env.JWT_SECRET ?? "dev-secret-change-in-production-min-32-chars";
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? "http://localhost:3000";
const PORT = Number(process.env.PORT ?? 3001);

const app = new Elysia()
  .use(
    cors({
      origin: CORS_ORIGIN,
      credentials: true,
      allowedHeaders: ["Content-Type", "Authorization"],
      methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    }),
  )
  .use(
    jwt({
      name: "jwt",
      secret: JWT_SECRET,
      exp: "15m",
    }),
  )
  .get("/health", () =>
    withMeta({ status: "ok", timestamp: new Date().toISOString() }),
  )
  .use(authController)
  .use(authMiddleware)
  .use(authProtectedController)
  .use(vehiclesController)
  .use(maintenanceController)
  .onError(({ error, set }) => {
    if (error instanceof AppError) {
      set.status = error.statusCode;
      return { error: error.message, code: error.code };
    }

    if (error instanceof ZodError) {
      set.status = 400;
      const first = error.issues[0];
      return {
        error: first?.message ?? "Datos no válidos",
        code: "VALIDATION_ERROR",
      };
    }

    console.error(error);
    set.status = 500;
    return { error: "Error interno del servidor", code: "INTERNAL_ERROR" };
  })
  .listen(PORT);

console.log(`Cartinance API running on http://localhost:${app.server?.port}`);

export type App = typeof app;
