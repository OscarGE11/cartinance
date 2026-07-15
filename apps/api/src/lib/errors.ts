export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400,
    public code?: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function unauthorized(message = "No autorizado"): AppError {
  return new AppError(message, 401, "UNAUTHORIZED");
}

export function forbidden(message = "Acceso denegado"): AppError {
  return new AppError(message, 403, "FORBIDDEN");
}

export function notFound(message = "Recurso no encontrado"): AppError {
  return new AppError(message, 404, "NOT_FOUND");
}

export function conflict(message: string): AppError {
  return new AppError(message, 409, "CONFLICT");
}
