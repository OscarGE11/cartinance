import {
  DEFAULT_MAINTENANCE_TEMPLATES,
  MAX_VEHICLES_PER_USER,
  type UpdateKmInput,
  type UpdateVehicleInput,
  type VehicleInput,
} from "@cartinance/shared";
import { forbidden, notFound } from "../../lib/errors";
import { toIso } from "../../lib/utils";
import { VehiclesRepository } from "./vehicles.repository";

export class VehiclesService {
  constructor(private readonly repo = new VehiclesRepository()) {}

  private serializeVehicle(vehicle: {
    id: string;
    userId: string;
    marca: string;
    modelo: string;
    anio: number | null;
    kmActual: number;
    kmActualizadoEn: Date;
    createdAt: Date;
  }) {
    return {
      id: vehicle.id,
      userId: vehicle.userId,
      marca: vehicle.marca,
      modelo: vehicle.modelo,
      anio: vehicle.anio,
      kmActual: vehicle.kmActual,
      kmActualizadoEn: toIso(vehicle.kmActualizadoEn),
      createdAt: toIso(vehicle.createdAt),
    };
  }

  async list(userId: string) {
    const items = await this.repo.findAllByUserId(userId);
    return items.map((v) => this.serializeVehicle(v));
  }

  async getById(id: string, userId: string) {
    const vehicle = await this.repo.findByIdAndUserId(id, userId);
    if (!vehicle) throw notFound("Vehículo no encontrado");
    return this.serializeVehicle(vehicle);
  }

  async create(userId: string, input: VehicleInput) {
    const count = await this.repo.countByUserId(userId);
    if (count >= MAX_VEHICLES_PER_USER) {
      throw forbidden(
        `Has alcanzado el límite de ${MAX_VEHICLES_PER_USER} vehículos`,
      );
    }

    const vehicle = await this.repo.create({
      userId,
      marca: input.marca,
      modelo: input.modelo,
      anio: input.anio ?? null,
      kmActual: input.kmActual,
    });

    await this.repo.createMaintenanceTemplates(
      DEFAULT_MAINTENANCE_TEMPLATES.map((t) => ({
        vehicleId: vehicle.id,
        tipo: t.tipo,
        intervaloKm: t.intervaloKm,
        intervaloMeses: t.intervaloMeses,
      })),
    );

    return this.serializeVehicle(vehicle);
  }

  async update(id: string, userId: string, input: UpdateVehicleInput) {
    const vehicle = await this.repo.findByIdAndUserId(id, userId);
    if (!vehicle) throw notFound("Vehículo no encontrado");

    const updated = await this.repo.update(id, {
      ...(input.marca !== undefined && { marca: input.marca }),
      ...(input.modelo !== undefined && { modelo: input.modelo }),
      ...(input.anio !== undefined && { anio: input.anio ?? null }),
    });

    return this.serializeVehicle(updated!);
  }

  async updateKm(id: string, userId: string, input: UpdateKmInput) {
    const vehicle = await this.repo.findByIdAndUserId(id, userId);
    if (!vehicle) throw notFound("Vehículo no encontrado");

    if (input.kmActual < vehicle.kmActual) {
      throw forbidden(
        "Los kilómetros no pueden ser menores al registro anterior",
      );
    }

    const updated = await this.repo.update(id, {
      kmActual: input.kmActual,
      kmActualizadoEn: new Date(),
    });

    return this.serializeVehicle(updated!);
  }

  async delete(id: string, userId: string) {
    const vehicle = await this.repo.findByIdAndUserId(id, userId);
    if (!vehicle) throw notFound("Vehículo no encontrado");
    await this.repo.delete(id);
    return { success: true };
  }
}
