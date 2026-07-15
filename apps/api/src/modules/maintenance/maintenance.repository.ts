import { and, desc, eq } from "drizzle-orm";
import { db } from "../../db";
import { maintenanceEvents, maintenanceTemplates } from "../../db/schema";

export class MaintenanceRepository {
  async findTemplateById(templateId: string) {
    const [template] = await db
      .select()
      .from(maintenanceTemplates)
      .where(eq(maintenanceTemplates.id, templateId))
      .limit(1);
    return template ?? null;
  }

  async findTemplateByIdAndVehicleId(templateId: string, vehicleId: string) {
    const [template] = await db
      .select()
      .from(maintenanceTemplates)
      .where(
        and(
          eq(maintenanceTemplates.id, templateId),
          eq(maintenanceTemplates.vehicleId, vehicleId),
        ),
      )
      .limit(1);
    return template ?? null;
  }

  async getTemplatesByVehicleId(vehicleId: string) {
    return db
      .select()
      .from(maintenanceTemplates)
      .where(eq(maintenanceTemplates.vehicleId, vehicleId));
  }

  async updateTemplate(
    templateId: string,
    data: Partial<{
      intervaloKm: number | null;
      intervaloMeses: number | null;
      activo: boolean;
    }>,
  ) {
    const [template] = await db
      .update(maintenanceTemplates)
      .set(data)
      .where(eq(maintenanceTemplates.id, templateId))
      .returning();
    return template;
  }

  async getLatestEventByTemplateId(templateId: string) {
    const [event] = await db
      .select()
      .from(maintenanceEvents)
      .where(eq(maintenanceEvents.templateId, templateId))
      .orderBy(desc(maintenanceEvents.fecha))
      .limit(1);
    return event ?? null;
  }

  async getEventsByVehicleId(vehicleId: string) {
    return db
      .select({
        id: maintenanceEvents.id,
        templateId: maintenanceEvents.templateId,
        fecha: maintenanceEvents.fecha,
        kmEnServicio: maintenanceEvents.kmEnServicio,
        notas: maintenanceEvents.notas,
        tipo: maintenanceTemplates.tipo,
      })
      .from(maintenanceEvents)
      .innerJoin(
        maintenanceTemplates,
        eq(maintenanceEvents.templateId, maintenanceTemplates.id),
      )
      .where(eq(maintenanceTemplates.vehicleId, vehicleId))
      .orderBy(desc(maintenanceEvents.fecha));
  }

  async createEvent(data: {
    templateId: string;
    fecha: Date;
    kmEnServicio: number;
    notas?: string | null;
  }) {
    const [event] = await db
      .insert(maintenanceEvents)
      .values(data)
      .returning();
    return event;
  }
}
