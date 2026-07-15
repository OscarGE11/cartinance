import {
  maintenanceEventSchema,
  maintenanceTemplateSchema,
} from "@cartinance/shared";
import { Elysia, t } from "elysia";
import { withMeta } from "../../lib/utils";
import { MaintenanceService } from "./maintenance.service";

const maintenanceService = new MaintenanceService();

export const maintenanceController = new Elysia({
  prefix: "/vehicles/:id/maintenance",
})
  .get(
    "/templates",
    async ({ params, userId }) => {
      const templates = await maintenanceService.getTemplates(params.id, userId);
      return withMeta(templates);
    },
    { params: t.Object({ id: t.String() }) },
  )
  .patch(
    "/templates/:templateId",
    async ({ params, body, userId }) => {
      const input = maintenanceTemplateSchema.parse(body);
      const template = await maintenanceService.updateTemplate(
        params.id,
        params.templateId,
        userId,
        input,
      );
      return withMeta(template);
    },
    {
      params: t.Object({
        id: t.String(),
        templateId: t.String(),
      }),
    },
  )
  .get(
    "/events",
    async ({ params, userId }) => {
      const events = await maintenanceService.getEvents(params.id, userId);
      return withMeta(events);
    },
    { params: t.Object({ id: t.String() }) },
  )
  .post(
    "/events",
    async ({ params, body, userId, set }) => {
      const input = maintenanceEventSchema.parse(body);
      const event = await maintenanceService.createEvent(
        params.id,
        userId,
        input,
      );
      set.status = 201;
      return withMeta(event);
    },
    { params: t.Object({ id: t.String() }) },
  )
  .get(
    "/status",
    async ({ params, userId }) => {
      const status = await maintenanceService.getStatus(params.id, userId);
      return withMeta(status);
    },
    { params: t.Object({ id: t.String() }) },
  );
