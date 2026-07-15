import type { LoginInput, RegisterInput } from "@cartinance/shared";
import { conflict } from "../../lib/errors";
import {
  generateRefreshToken,
  hashToken,
  toIso,
} from "../../lib/utils";
import { AuthRepository } from "./auth.repository";

const REFRESH_TOKEN_DAYS = 30;

export class AuthService {
  constructor(private readonly repo = new AuthRepository()) {}

  private serializeUser(user: { id: string; email: string; createdAt: Date }) {
    return {
      id: user.id,
      email: user.email,
      createdAt: toIso(user.createdAt),
    };
  }

  async register(input: RegisterInput) {
    const existing = await this.repo.findUserByEmail(input.email);
    if (existing) {
      throw conflict("Ya existe una cuenta con este email");
    }

    const passwordHash = await Bun.password.hash(input.password);
    const user = await this.repo.createUser(input.email, passwordHash);
    const tokens = await this.createTokens(user.id);

    return {
      user: this.serializeUser(user),
      ...tokens,
    };
  }

  async login(input: LoginInput) {
    const user = await this.repo.findUserByEmail(input.email);
    if (!user) {
      throw conflict("Email o contraseña incorrectos");
    }

    const valid = await Bun.password.verify(input.password, user.passwordHash);
    if (!valid) {
      throw conflict("Email o contraseña incorrectos");
    }

    const tokens = await this.createTokens(user.id);
    return {
      user: this.serializeUser(user),
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    const tokenHash = await hashToken(refreshToken);
    const stored = await this.repo.findRefreshToken(tokenHash);

    if (!stored || stored.expiresAt < new Date()) {
      if (stored) await this.repo.deleteRefreshToken(tokenHash);
      throw conflict("Sesión expirada, inicia sesión de nuevo");
    }

    const user = await this.repo.findUserById(stored.userId);
    if (!user) {
      await this.repo.deleteRefreshToken(tokenHash);
      throw conflict("Usuario no encontrado");
    }

    await this.repo.deleteRefreshToken(tokenHash);
    const tokens = await this.createTokens(user.id);

    return {
      user: this.serializeUser(user),
      ...tokens,
    };
  }

  async logout(refreshToken: string) {
    const tokenHash = await hashToken(refreshToken);
    await this.repo.deleteRefreshToken(tokenHash);
  }

  private async createTokens(userId: string) {
    const refreshToken = generateRefreshToken();
    const tokenHash = await hashToken(refreshToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_DAYS);

    await this.repo.saveRefreshToken(userId, tokenHash, expiresAt);

    return { refreshToken };
  }
}
