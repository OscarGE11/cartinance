import {
  MAINTENANCE_TYPE_LABELS,
  PROXIMO_DAYS_THRESHOLD,
  PROXIMO_KM_THRESHOLD,
  type MaintenanceEventInput,
  type MaintenanceStatus,
  type MaintenanceStatusItem,
  type MaintenanceTemplateInput,
  type MaintenanceType,
} from "@cartinance/shared";
import { notFound } from "../../lib/errors";
import { addMonths, daysBetween, toIso } from "../../lib/utils";
import { VehiclesRepository } from "../vehicles/vehicles.repository";
import { MaintenanceRepository } from "./maintenance.repository";

export class MaintenanceService {
  constructor(
    private readonly repo = new MaintenanceRepository(),
    private readonly vehiclesRepo = new VehiclesRepository(),
  ) {}

  private serializeTemplate(template: {
    id: string;
    vehicleId: string;
    tipo: string;
    intervaloKm: number | null;
    intervaloMeses: number | null;
    activo: boolean;
  }) {
    return {
      id: template.id,
      vehicleId: template.vehicleId,
      tipo: template.tipo as MaintenanceType,
      intervaloKm: template.intervaloKm,
      intervaloMeses: template.intervaloMeses,
      activo: template.activo,
    };
  }

  private serializeEvent(event: {
    id: string;
    templateId: string;
    fecha: Date;
    kmEnServicio: number;
    notas: string | null;
  }) {
    return {
      id: event.id,
      templateId: event.templateId,
      fecha: toIso(event.fecha),
      kmEnServicio: event.kmEnServicio,
      notas: event.notas,
    };
  }

  private async ensureVehicleAccess(vehicleId: string, userId: string) {
    const vehicle = await this.vehiclesRepo.findByIdAndUserId(vehicleId, userId);
    if (!vehicle) throw notFound("Vehículo no encontrado");
    return vehicle;
  }

  async getTemplates(vehicleId: string, userId: string) {
    await this.ensureVehicleAccess(vehicleId, userId);
    const templates = await this.repo.getTemplatesByVehicleId(vehicleId);
    return templates.map((t) => this.serializeTemplate(t));
  }

  async updateTemplate(
    vehicleId: string,
    templateId: string,
    userId: string,
    input: MaintenanceTemplateInput,
  ) {
    await this.ensureVehicleAccess(vehicleId, userId);
    const template = await this.repo.findTemplateByIdAndVehicleId(
      templateId,
      vehicleId,
    );
    if (!template) throw notFound("Plantilla no encontrada");

    const updated = await this.repo.updateTemplate(templateId, {
      ...(input.intervaloKm !== undefined && {
        intervaloKm: input.intervaloKm,
      }),
      ...(input.intervaloMeses !== undefined && {
        intervaloMeses: input.intervaloMeses,
      }),
      ...(input.activo !== undefined && { activo: input.activo }),
    });

    return this.serializeTemplate(updated!);
  }

  async getEvents(vehicleId: string, userId: string) {
    await this.ensureVehicleAccess(vehicleId, userId);
    const events = await this.repo.getEventsByVehicleId(vehicleId);
    return events.map((e) => ({
      ...this.serializeEvent(e),
      tipo: e.tipo as MaintenanceType,
    }));
  }

  async createEvent(
    vehicleId: string,
    userId: string,
    input: MaintenanceEventInput,
  ) {
    const vehicle = await this.ensureVehicleAccess(vehicleId, userId);
    const template = await this.repo.findTemplateByIdAndVehicleId(
      input.templateId,
      vehicleId,
    );
    if (!template) throw notFound("Plantilla no encontrada");

    if (input.kmEnServicio < vehicle.kmActual - 50000) {
      throw notFound("Los km del servicio no son coherentes");
    }

    const event = await this.repo.createEvent({
      templateId: input.templateId,
      fecha: new Date(input.fecha),
      kmEnServicio: input.kmEnServicio,
      notas: input.notas ?? null,
    });

    return this.serializeEvent(event);
  }

  async getStatus(vehicleId: string, userId: string): Promise<MaintenanceStatusItem[]> {
    const vehicle = await this.ensureVehicleAccess(vehicleId, userId);
    const templates = await this.repo.getTemplatesByVehicleId(vehicleId);
    const now = new Date();

    const items: MaintenanceStatusItem[] = [];

    for (const template of templates.filter((t) => t.activo)) {
      const tipo = template.tipo as MaintenanceType;
      const lastEvent = await this.repo.getLatestEventByTemplateId(template.id);

      const baseDate = lastEvent?.fecha ?? vehicle.createdAt;
      const baseKm = lastEvent?.kmEnServicio ?? vehicle.kmActual;

      let proximoKm: number | null = null;
      let proximaFecha: Date | null = null;
      let kmRestantes: number | null = null;
      let diasRestantes: number | null = null;

      if (template.intervaloKm) {
        proximoKm = baseKm + template.intervaloKm;
        kmRestantes = proximoKm - vehicle.kmActual;
      }

      if (template.intervaloMeses) {
        proximaFecha = addMonths(baseDate, template.intervaloMeses);
        diasRestantes = daysBetween(now, proximaFecha);
      }

      const estado = this.calculateStatus(kmRestantes, diasRestantes);

      items.push({
        templateId: template.id,
        tipo,
        label: MAINTENANCE_TYPE_LABELS[tipo] ?? tipo,
        estado,
        proximoKm,
        proximaFecha: proximaFecha ? toIso(proximaFecha) : null,
        kmRestantes,
        diasRestantes,
        ultimoEvento: lastEvent ? this.serializeEvent(lastEvent) : null,
      });
    }

    return items.sort((a, b) => {
      const priority = { vencido: 0, proximo: 1, ok: 2 };
      return priority[a.estado] - priority[b.estado];
    });
  }

  private calculateStatus(
    kmRestantes: number | null,
    diasRestantes: number | null,
  ): MaintenanceStatus {
    const kmVencido = kmRestantes !== null && kmRestantes <= 0;
    const kmProximo =
      kmRestantes !== null &&
      kmRestantes > 0 &&
      kmRestantes <= PROXIMO_KM_THRESHOLD;
    const diasVencido = diasRestantes !== null && diasRestantes <= 0;
    const diasProximo =
      diasRestantes !== null &&
      diasRestantes > 0 &&
      diasRestantes <= PROXIMO_DAYS_THRESHOLD;

    if (kmVencido || diasVencido) return "vencido";
    if (kmProximo || diasProximo) return "proximo";
    return "ok";
  }
}
