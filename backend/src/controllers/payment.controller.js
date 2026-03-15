const { z } = require("zod");
const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const { getPagination } = require("../utils/pagination");
const paymentService = require("../services/payment.service");

const createSchema = z.object({
  client_id: z.string().min(1),
  invoice_id: z.string().min(1),
  amount: z.coerce.number().positive(),
  payment_method: z.enum(["cash", "card", "transfer", "mobile_payment"]),
  payment_date: z.string().datetime().optional()
});

const list = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const filters = {
    clientId: req.query.clientId ? String(req.query.clientId) : null,
    invoiceId: req.query.invoiceId ? String(req.query.invoiceId) : null,
    paymentMethod: req.query.paymentMethod ? String(req.query.paymentMethod) : null,
    from: req.query.from ? new Date(String(req.query.from)) : null,
    to: req.query.to ? new Date(String(req.query.to)) : null
  };
  const { items, total } = await paymentService.listPayments({ currentUser: req.user, filters, pagination });
  return ok(res, { items, total, page: pagination.page, limit: pagination.limit }, "");
});

const getById = asyncHandler(async (req, res) => {
  const payment = await paymentService.getPaymentById({ currentUser: req.user, id: req.params.id });
  return ok(res, { payment }, "");
});

const create = asyncHandler(async (req, res) => {
  const input = createSchema.parse(req.body);
  const payment = await paymentService.registerPayment({
    currentUser: req.user,
    input: {
      clientId: input.client_id,
      invoiceId: input.invoice_id,
      amount: input.amount,
      paymentMethod: input.payment_method,
      paymentDate: input.payment_date ? new Date(input.payment_date) : null
    }
  });
  return ok(res, { payment }, "Payment registered");
});

module.exports = { list, getById, create };
