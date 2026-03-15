const { z } = require("zod");
const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const { getPagination } = require("../utils/pagination");
const expenseService = require("../services/expense.service");

const createSchema = z.object({
  category: z.string().min(1),
  description: z.string().min(1).optional(),
  amount: z.coerce.number().positive(),
  expense_date: z.string().datetime().optional()
});

const list = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const filters = {
    category: req.query.category ? String(req.query.category) : null,
    from: req.query.from ? new Date(String(req.query.from)) : null,
    to: req.query.to ? new Date(String(req.query.to)) : null
  };
  const { items, total } = await expenseService.listExpenses({ currentUser: req.user, filters, pagination });
  return ok(res, { items, total, page: pagination.page, limit: pagination.limit }, "");
});

const create = asyncHandler(async (req, res) => {
  const input = createSchema.parse(req.body);
  const expense = await expenseService.createExpense({
    currentUser: req.user,
    input: {
      category: input.category,
      description: input.description ?? null,
      amount: input.amount,
      expenseDate: input.expense_date ? new Date(input.expense_date) : null
    }
  });
  return ok(res, { expense }, "Expense created");
});

module.exports = { list, create };
