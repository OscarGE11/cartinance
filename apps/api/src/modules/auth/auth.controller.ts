import {
  loginSchema,
  refreshSchema,
  registerSchema,
} from "@cartinance/shared";
import { Elysia } from "elysia";
import { AppError } from "../../lib/errors";
import { withMeta } from "../../lib/utils";
import { AuthRepository } from "./auth.repository";
import { AuthService } from "./auth.service";

const authService = new AuthService();
const authRepo = new AuthRepository();

export const authController = new Elysia({ prefix: "/auth" })
  .post("/registro", async ({ body, jwt, set }) => {
    const input = registerSchema.parse(body);
    const result = await authService.register(input);
    const accessToken = await jwt.sign({ sub: result.user.id });

    set.status = 201;
    return withMeta({
      user: result.user,
      accessToken,
      refreshToken: result.refreshToken,
    });
  })
  .post("/login", async ({ body, jwt }) => {
    const input = loginSchema.parse(body);
    const result = await authService.login(input);
    const accessToken = await jwt.sign({ sub: result.user.id });

    return withMeta({
      user: result.user,
      accessToken,
      refreshToken: result.refreshToken,
    });
  })
  .post("/refresh", async ({ body, jwt }) => {
    const { refreshToken } = refreshSchema.parse(body);
    const result = await authService.refresh(refreshToken);
    const accessToken = await jwt.sign({ sub: result.user.id });

    return withMeta({
      user: result.user,
      accessToken,
      refreshToken: result.refreshToken,
    });
  })
  .post("/logout", async ({ body }) => {
    const { refreshToken } = refreshSchema.parse(body);
    await authService.logout(refreshToken);
    return withMeta({ success: true });
  });

export const authProtectedController = new Elysia({ prefix: "/auth" }).get(
  "/me",
  async ({ userId }) => {
    const user = await authRepo.findUserById(userId);
    if (!user) throw new AppError("Usuario no encontrado", 404);

    return withMeta({
      id: user.id,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
    });
  },
);
