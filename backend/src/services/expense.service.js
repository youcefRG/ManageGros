const { Prisma } = require("@prisma/client");
const { prisma } = require("../config/database");
const { ApiError } = require("../utils/api-error");
const expenseRepo = require("../repositories/expense.repository");

const createExpense = async ({ currentUser, input }) => {
  if (!["admin", "stock_manager"].includes(currentUser.role)) throw new ApiError(403, "Forbidden");

  return prisma.$transaction(async (tx) => {
    const amount = new Prisma.Decimal(input.amount);
    if (amount.lte(0)) throw new ApiError(400, "Amount must be positive");

    const expense = await tx.expense.create({
      data: {
        category: input.category,
        description: input.description ?? null,
        amount,
        expenseDate: input.expenseDate ?? new Date()
      }
    });

    await tx.ledgerEntry.create({
      data: {
        referenceType: "expense",
        referenceId: expense.id,
        amount,
        entryType: "expense",
        expenseId: expense.id
      }
    });

    return expense;
  });
};

const listExpenses = async ({ currentUser, filters, pagination }) => {
  if (!["admin", "stock_manager"].includes(currentUser.role)) throw new ApiError(403, "Forbidden");

  const where = {};
  if (filters.category) where.category = filters.category;
  if (filters.from || filters.to) {
    where.expenseDate = {};
    if (filters.from) where.expenseDate.gte = filters.from;
    if (filters.to) where.expenseDate.lte = filters.to;
  }

  return expenseRepo.listExpenses({ where, ...pagination });
};

module.exports = { createExpense, listExpenses };
