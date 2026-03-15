const { z } = require("zod");
const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const { getPagination } = require("../utils/pagination");
const deliveryService = require("../services/delivery.service");

const assignSchema = z.object({
  order_id: z.string().min(1),
  worker_id: z.string().min(1),
  vehicle: z.string().min(1).optional()
});

const startSchema = z.object({
  delivery_id: z.string().min(1)
});

const eventSchema = z.object({
  delivery_id: z.string().min(1),
  event_type: z.enum([
    "assigned",
    "pickup_confirmed",
    "route_started",
    "arrived_client",
    "delivery_confirmed",
    "delivery_failed"
  ]),
  note: z.string().min(1).optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional()
});

const proofSchema = z.object({
  delivery_id: z.string().min(1),
  photo_url: z.string().url().optional(),
  signature_url: z.string().url().optional()
});

const assign = asyncHandler(async (req, res) => {
  const input = assignSchema.parse(req.body);
  const delivery = await deliveryService.assign({
    currentUser: req.user,
    orderId: input.order_id,
    workerId: input.worker_id,
    vehicle: input.vehicle ?? null
  });
  return ok(res, { delivery }, "Delivery assigned");
});

const start = asyncHandler(async (req, res) => {
  const input = startSchema.parse({ delivery_id: req.params.delivery_id });
  const delivery = await deliveryService.start({ currentUser: req.user, deliveryId: input.delivery_id });
  return ok(res, { delivery }, "Delivery started");
});

const complete = asyncHandler(async (req, res) => {
  const input = startSchema.parse({ delivery_id: req.params.delivery_id });
  const delivery = await deliveryService.complete({ currentUser: req.user, deliveryId: input.delivery_id });
  return ok(res, { delivery }, "Delivery completed");
});

const events = asyncHandler(async (req, res) => {
  const input = eventSchema.parse(req.body);
  const event = await deliveryService.logEvent({
    currentUser: req.user,
    input: {
      deliveryId: input.delivery_id,
      eventType: input.event_type,
      note: input.note ?? null,
      latitude: typeof input.latitude === "number" ? input.latitude : null,
      longitude: typeof input.longitude === "number" ? input.longitude : null
    }
  });
  return ok(res, { event }, "Event logged");
});

const proof = asyncHandler(async (req, res) => {
  const input = proofSchema.parse(req.body);
  const result = await deliveryService.proof({
    currentUser: req.user,
    input: { deliveryId: input.delivery_id, photoUrl: input.photo_url ?? null, signatureUrl: input.signature_url ?? null }
  });
  return ok(res, { proof: result }, "Proof saved");
});

const list = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const filters = {
    status: req.query.status ? String(req.query.status) : null,
    workerId: req.query.workerId ? String(req.query.workerId) : null,
    orderId: req.query.orderId ? String(req.query.orderId) : null
  };
  const result = await deliveryService.list({ currentUser: req.user, filters, pagination });
  return ok(res, { items: result.items, total: result.total, page: pagination.page, limit: pagination.limit }, "");
});

const getById = asyncHandler(async (req, res) => {
  const delivery = await deliveryService.getById({ currentUser: req.user, id: req.params.id });
  return ok(res, { delivery }, "");
});

module.exports = { list, getById, assign, start, complete, events, proof };
