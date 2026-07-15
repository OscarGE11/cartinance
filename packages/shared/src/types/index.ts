import type { MAINTENANCE_TYPE_LABELS } from "../constants/index";

export type MaintenanceType = keyof typeof MAINTENANCE_TYPE_LABELS;

export type MaintenanceStatus = "ok" | "proximo" | "vencido";

export interface ApiMeta {
  disclaimer: string;
}

export interface User {
  id: string;
  email: string;
  createdAt: string;
}

export interface Vehicle {
  id: string;
  userId: string;
  marca: string;
  modelo: string;
  anio: number | null;
  kmActual: number;
  kmActualizadoEn: string;
  createdAt: string;
}

export interface MaintenanceTemplate {
  id: string;
  vehicleId: string;
  tipo: MaintenanceType;
  intervaloKm: number | null;
  intervaloMeses: number | null;
  activo: boolean;
}

export interface MaintenanceEvent {
  id: string;
  templateId: string;
  fecha: string;
  kmEnServicio: number;
  notas: string | null;
}

export interface MaintenanceStatusItem {
  templateId: string;
  tipo: MaintenanceType;
  label: string;
  estado: MaintenanceStatus;
  proximoKm: number | null;
  proximaFecha: string | null;
  kmRestantes: number | null;
  diasRestantes: number | null;
  ultimoEvento: MaintenanceEvent | null;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface ApiResponse<T> {
  data: T;
  meta?: ApiMeta;
}

export interface ApiError {
  error: string;
  code?: string;
}
