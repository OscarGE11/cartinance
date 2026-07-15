import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const vehicles = pgTable("vehicles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  marca: text("marca").notNull(),
  modelo: text("modelo").notNull(),
  anio: integer("anio"),
  kmActual: integer("km_actual").notNull().default(0),
  kmActualizadoEn: timestamp("km_actualizado_en", { withTimezone: true })
    .notNull()
    .defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const maintenanceTemplates = pgTable("maintenance_templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleId: uuid("vehicle_id")
    .notNull()
    .references(() => vehicles.id, { onDelete: "cascade" }),
  tipo: text("tipo").notNull(),
  intervaloKm: integer("intervalo_km"),
  intervaloMeses: integer("intervalo_meses"),
  activo: boolean("activo").notNull().default(true),
});

export const maintenanceEvents = pgTable("maintenance_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  templateId: uuid("template_id")
    .notNull()
    .references(() => maintenanceTemplates.id, { onDelete: "cascade" }),
  fecha: timestamp("fecha", { withTimezone: true }).notNull(),
  kmEnServicio: integer("km_en_servicio").notNull(),
  notas: text("notas"),
});

export const refreshTokens = pgTable("refresh_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export type User = typeof users.$inferSelect;
export type Vehicle = typeof vehicles.$inferSelect;
export type MaintenanceTemplate = typeof maintenanceTemplates.$inferSelect;
export type MaintenanceEvent = typeof maintenanceEvents.$inferSelect;
