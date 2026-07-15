export const MAX_VEHICLES_PER_USER = 3;

export const DISCLAIMER_TEXT =
  "Datos orientativos. Consulta siempre el manual del fabricante de tu vehículo.";

export const MAINTENANCE_TYPE_LABELS = {
  aceite: "Aceite motor",
  filtro_aceite: "Filtro de aceite",
  filtro_aire: "Filtro de aire",
  filtro_habitaculo: "Filtro habitáculo",
  ruedas: "Neumáticos",
  correa_distribucion: "Correa de distribución",
  correa_accesorios: "Correa de accesorios",
  liquido_frenos: "Líquido de frenos",
  itv: "ITV",
} as const;

export const DEFAULT_MAINTENANCE_TEMPLATES = [
  { tipo: "aceite" as const, intervaloKm: 15000, intervaloMeses: 12 },
  { tipo: "filtro_aceite" as const, intervaloKm: 15000, intervaloMeses: 12 },
  { tipo: "filtro_aire" as const, intervaloKm: 30000, intervaloMeses: 24 },
  { tipo: "ruedas" as const, intervaloKm: 40000, intervaloMeses: 48 },
  {
    tipo: "correa_distribucion" as const,
    intervaloKm: 120000,
    intervaloMeses: 96,
  },
  { tipo: "itv" as const, intervaloKm: null, intervaloMeses: 12 },
] as const;

export const PROXIMO_KM_THRESHOLD = 1000;
export const PROXIMO_DAYS_THRESHOLD = 30;
