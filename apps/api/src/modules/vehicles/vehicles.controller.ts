import {
  updateKmSchema,
  updateVehicleSchema,
  vehicleSchema,
} from "@cartinance/shared";
import { Elysia, t } from "elysia";
import { withMeta } from "../../lib/utils";
import { VehiclesService } from "./vehicles.service";

const vehiclesService = new VehiclesService();

export const vehiclesController = new Elysia({ prefix: "/vehicles" })
  .get("/", async ({ userId }) => {
    const vehicles = await vehiclesService.list(userId);
    return withMeta(vehicles);
  })
  .post("/", async ({ body, userId, set }) => {
    const input = vehicleSchema.parse(body);
    const vehicle = await vehiclesService.create(userId, input);
    set.status = 201;
    return withMeta(vehicle);
  })
  .get(
    "/:id",
    async ({ params, userId }) => {
      const vehicle = await vehiclesService.getById(params.id, userId);
      return withMeta(vehicle);
    },
    { params: t.Object({ id: t.String() }) },
  )
  .patch(
    "/:id",
    async ({ params, body, userId }) => {
      const input = updateVehicleSchema.parse(body);
      const vehicle = await vehiclesService.update(params.id, userId, input);
      return withMeta(vehicle);
    },
    { params: t.Object({ id: t.String() }) },
  )
  .patch(
    "/:id/km",
    async ({ params, body, userId }) => {
      const input = updateKmSchema.parse(body);
      const vehicle = await vehiclesService.updateKm(params.id, userId, input);
      return withMeta(vehicle);
    },
    { params: t.Object({ id: t.String() }) },
  )
  .delete(
    "/:id",
    async ({ params, userId }) => {
      const result = await vehiclesService.delete(params.id, userId);
      return withMeta(result);
    },
    { params: t.Object({ id: t.String() }) },
  );
