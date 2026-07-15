import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Email no válido"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres"),
});

export const loginSchema = z.object({
  email: z.string().email("Email no válido"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const vehicleSchema = z.object({
  marca: z.string().min(1, "La marca es obligatoria"),
  modelo: z.string().min(1, "El modelo es obligatorio"),
  anio: z.number().int().min(1900).max(2100).optional().nullable(),
  kmActual: z.number().int().min(0, "Los km deben ser positivos"),
});

export const updateVehicleSchema = vehicleSchema
  .omit({ kmActual: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Debes enviar al menos un campo",
  });

export const updateKmSchema = z.object({
  kmActual: z.number().int().min(0, "Los km deben ser positivos"),
});

export const maintenanceTemplateSchema = z.object({
  intervaloKm: z.number().int().min(0).nullable().optional(),
  intervaloMeses: z.number().int().min(1).nullable().optional(),
  activo: z.boolean().optional(),
});

export const maintenanceEventSchema = z.object({
  templateId: z.string().uuid(),
  fecha: z.string().datetime({ offset: true }).or(z.string().date()),
  kmEnServicio: z.number().int().min(0),
  notas: z.string().max(500).optional().nullable(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VehicleInput = z.infer<typeof vehicleSchema>;
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>;
export type UpdateKmInput = z.infer<typeof updateKmSchema>;
export type MaintenanceTemplateInput = z.infer<typeof maintenanceTemplateSchema>;
export type MaintenanceEventInput = z.infer<typeof maintenanceEventSchema>;
