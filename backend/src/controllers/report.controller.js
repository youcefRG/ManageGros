const { z } = require("zod");
const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const reportService = require("../services/report.service");

const salesQuerySchema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional()
});

const sales = asyncHandler(async (req, res) => {
  const q = salesQuerySchema.parse(req.query);
  const from = q.from ? new Date(q.from) : null;
  const to = q.to ? new Date(q.to) : null;
  const report = await reportService.salesReport({ from, to });
  return ok(res, { report }, "");
});

const products = asyncHandler(async (_req, res) => {
  const report = await reportService.productsReport();
  return ok(res, { report }, "");
});

const clients = asyncHandler(async (_req, res) => {
  const report = await reportService.clientsReport();
  return ok(res, { report }, "");
});

const profit = asyncHandler(async (req, res) => {
  const q = salesQuerySchema.parse(req.query);
  const from = q.from ? new Date(q.from) : null;
  const to = q.to ? new Date(q.to) : null;
  const report = await reportService.profitReport({ from, to });
  return ok(res, { report }, "");
});

const expenses = asyncHandler(async (req, res) => {
  const q = salesQuerySchema.parse(req.query);
  const from = q.from ? new Date(q.from) : null;
  const to = q.to ? new Date(q.to) : null;
  const report = await reportService.expensesReport({ from, to });
  return ok(res, { report }, "");
});

const deliveryPerformance = asyncHandler(async (req, res) => {
  const q = salesQuerySchema.parse(req.query);
  const from = q.from ? new Date(q.from) : null;
  const to = q.to ? new Date(q.to) : null;
  const report = await reportService.deliveryPerformanceReport({ from, to });
  return ok(res, { report }, "");
});

const trend = asyncHandler(async (req, res) => {
  const monthsCount = parseInt(req.query.months) || 6;
  const report = await reportService.trendReport(monthsCount);
  return ok(res, { report }, "");
});

module.exports = { sales, products, clients, profit, expenses, deliveryPerformance, trend };
