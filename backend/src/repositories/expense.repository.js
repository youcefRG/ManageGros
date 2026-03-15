const { prisma } = require("../config/database");

const listExpenses = async ({ where, skip, take }) => {
  const [items, total] = await Promise.all([
    prisma.expense.findMany({ where, orderBy: { expenseDate: "desc" }, skip, take, include: { ledgerEntry: true } }),
    prisma.expense.count({ where })
  ]);
  return { items, total };
};

module.exports = { listExpenses };
