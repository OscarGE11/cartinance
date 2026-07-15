import { and, count, desc, eq } from "drizzle-orm";
import { db } from "../../db";
import {
  maintenanceEvents,
  maintenanceTemplates,
  vehicles,
} from "../../db/schema";

export class VehiclesRepository {
  async countByUserId(userId: string) {
    const [result] = await db
      .select({ count: count() })
      .from(vehicles)
      .where(eq(vehicles.userId, userId));
    return result?.count ?? 0;
  }

  async findAllByUserId(userId: string) {
    return db
      .select()
      .from(vehicles)
      .where(eq(vehicles.userId, userId))
      .orderBy(desc(vehicles.createdAt));
  }

  async findById(id: string) {
    const [vehicle] = await db
      .select()
      .from(vehicles)
      .where(eq(vehicles.id, id))
      .limit(1);
    return vehicle ?? null;
  }

  async findByIdAndUserId(id: string, userId: string) {
    const [vehicle] = await db
      .select()
      .from(vehicles)
      .where(and(eq(vehicles.id, id), eq(vehicles.userId, userId)))
      .limit(1);
    return vehicle ?? null;
  }

  async create(data: {
    userId: string;
    marca: string;
    modelo: string;
    anio?: number | null;
    kmActual: number;
  }) {
    const [vehicle] = await db
      .insert(vehicles)
      .values({
        userId: data.userId,
        marca: data.marca,
        modelo: data.modelo,
        anio: data.anio ?? null,
        kmActual: data.kmActual,
        kmActualizadoEn: new Date(),
      })
      .returning();
    return vehicle;
  }

  async update(
    id: string,
    data: Partial<{
      marca: string;
      modelo: string;
      anio: number | null;
      kmActual: number;
      kmActualizadoEn: Date;
    }>,
  ) {
    const [vehicle] = await db
      .update(vehicles)
      .set(data)
      .where(eq(vehicles.id, id))
      .returning();
    return vehicle;
  }

  async delete(id: string) {
    await db.delete(vehicles).where(eq(vehicles.id, id));
  }

  async createMaintenanceTemplates(
    templates: Array<{
      vehicleId: string;
      tipo: string;
      intervaloKm: number | null;
      intervaloMeses: number | null;
    }>,
  ) {
    if (templates.length === 0) return [];
    return db.insert(maintenanceTemplates).values(templates).returning();
  }

  async getTemplatesByVehicleId(vehicleId: string) {
    return db
      .select()
      .from(maintenanceTemplates)
      .where(eq(maintenanceTemplates.vehicleId, vehicleId));
  }

  async getEventsByVehicleId(vehicleId: string) {
    return db
      .select({
        id: maintenanceEvents.id,
        templateId: maintenanceEvents.templateId,
        fecha: maintenanceEvents.fecha,
        kmEnServicio: maintenanceEvents.kmEnServicio,
        notas: maintenanceEvents.notas,
      })
      .from(maintenanceEvents)
      .innerJoin(
        maintenanceTemplates,
        eq(maintenanceEvents.templateId, maintenanceTemplates.id),
      )
      .where(eq(maintenanceTemplates.vehicleId, vehicleId))
      .orderBy(desc(maintenanceEvents.fecha));
  }
}
