const { Prisma } = require("@prisma/client");
const { prisma } = require("../config/database");

const salesReport = async ({ from, to }) => {
  const where = {};
  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = from;
    if (to) where.createdAt.lte = to;
  }

  const [invoiceAgg, invoicesByStatus, ordersByStatus] = await Promise.all([
    prisma.invoice.aggregate({ where, _sum: { totalAmount: true }, _count: { id: true } }),
    prisma.invoice.groupBy({ where, by: ["paymentStatus"], _count: { _all: true }, _sum: { totalAmount: true } }),
    prisma.order.groupBy({ where: where.createdAt ? { createdAt: where.createdAt } : {}, by: ["status"], _count: { _all: true } })
  ]);

  return {
    totalInvoiced: invoiceAgg._sum.totalAmount ?? new Prisma.Decimal(0),
    invoicesCount: invoiceAgg._count.id,
    invoicesByPaymentStatus: invoicesByStatus.map((r) => ({
      paymentStatus: r.paymentStatus,
      count: r._count._all,
      totalAmount: r._sum.totalAmount ?? new Prisma.Decimal(0)
    })),
    ordersByStatus: ordersByStatus.map((r) => ({ status: r.status, count: r._count._all }))
  };
};

const productsReport = async () => {
  const grouped = await prisma.orderItem.groupBy({
    by: ["productId"],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: 50
  });

  const productIds = grouped.map((g) => g.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
  const productMap = new Map(products.map((p) => [p.id, p]));

  const items = grouped
    .map((g) => {
      const product = productMap.get(g.productId);
      if (!product) return null;
      const soldQty = g._sum.quantity ?? 0;
      return {
        productId: product.id,
        name: product.name,
        category: product.category,
        soldQuantity: soldQty,
        estimatedRevenue: product.salePrice.mul(soldQty)
      };
    })
    .filter(Boolean);

  return { items };
};

const clientsReport = async () => {
  const clients = await prisma.client.findMany({
    orderBy: { createdAt: "desc" },
    include: { orders: { include: { invoice: true } } }
  });

  const items = clients.map((c) => {
    let totalInvoiced = new Prisma.Decimal(0);
    let invoicesCount = 0;
    for (const o of c.orders) {
      if (o.invoice) {
        invoicesCount += 1;
        totalInvoiced = totalInvoiced.plus(o.invoice.totalAmount);
      }
    }
    return {
      clientId: c.id,
      name: c.name,
      phone: c.phone,
      creditBalance: c.creditBalance,
      ordersCount: c.orders.length,
      invoicesCount,
      totalInvoiced
    };
  });

  return { items };
};

const profitReport = async ({ from, to }) => {
  const invoiceWhere = {};
  const paymentWhere = {};
  const expenseWhere = {};

  if (from || to) {
    invoiceWhere.createdAt = {};
    paymentWhere.paymentDate = {};
    expenseWhere.expenseDate = {};
    if (from) {
      invoiceWhere.createdAt.gte = from;
      paymentWhere.paymentDate.gte = from;
      expenseWhere.expenseDate.gte = from;
    }
    if (to) {
      invoiceWhere.createdAt.lte = to;
      paymentWhere.paymentDate.lte = to;
      expenseWhere.expenseDate.lte = to;
    }
  }

  const [salesAgg, paymentsAgg, expensesAgg] = await Promise.all([
    prisma.invoice.aggregate({ where: invoiceWhere, _sum: { totalAmount: true } }),
    prisma.payment.aggregate({ where: paymentWhere, _sum: { amount: true } }),
    prisma.expense.aggregate({ where: expenseWhere, _sum: { amount: true } })
  ]);

  const totalSales = salesAgg._sum.totalAmount ?? new Prisma.Decimal(0);
  const totalPayments = paymentsAgg._sum.amount ?? new Prisma.Decimal(0);
  const totalExpenses = expensesAgg._sum.amount ?? new Prisma.Decimal(0);

  return {
    totalSales,
    totalPayments,
    totalExpenses,
    netProfit: totalPayments.minus(totalExpenses)
  };
};

const expensesReport = async ({ from, to }) => {
  const where = {};
  if (from || to) {
    where.expenseDate = {};
    if (from) where.expenseDate.gte = from;
    if (to) where.expenseDate.lte = to;
  }

  const [totalAgg, grouped] = await Promise.all([
    prisma.expense.aggregate({ where, _sum: { amount: true }, _count: { id: true } }),
    prisma.expense.groupBy({ where, by: ["category"], _sum: { amount: true }, _count: { _all: true } })
  ]);

  return {
    totalExpenses: totalAgg._sum.amount ?? new Prisma.Decimal(0),
    expensesCount: totalAgg._count.id,
    byCategory: grouped.map((g) => ({
      category: g.category,
      count: g._count._all,
      totalAmount: g._sum.amount ?? new Prisma.Decimal(0)
    }))
  };
};

const deliveryPerformanceReport = async ({ from, to }) => {
  const where = {};
  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = from;
    if (to) where.createdAt.lte = to;
  }

  const [totalDeliveries, successfulDeliveries, failedDeliveries, completedDeliveries] = await Promise.all([
    prisma.delivery.count({ where }),
    prisma.delivery.count({ where: { ...where, deliveryStatus: "delivered" } }),
    prisma.delivery.count({ where: { ...where, deliveryStatus: "failed" } }),
    prisma.delivery.findMany({
      where: { ...where, deliveryStatus: "delivered", startedAt: { not: null }, completedAt: { not: null } },
      select: { workerId: true, startedAt: true, completedAt: true }
    })
  ]);

  let totalMs = 0;
  for (const d of completedDeliveries) {
    totalMs += new Date(d.completedAt).getTime() - new Date(d.startedAt).getTime();
  }
  const averageDeliveryTimeMs = completedDeliveries.length ? Math.floor(totalMs / completedDeliveries.length) : 0;

  const byWorker = await prisma.delivery.groupBy({
    by: ["workerId"],
    where: { ...where, deliveryStatus: "delivered" },
    _count: { _all: true },
    orderBy: { _count: { workerId: "desc" } },
    take: 1
  });

  let topDeliveryWorker = null;
  if (byWorker.length) {
    const worker = await prisma.user.findUnique({
      where: { id: byWorker[0].workerId },
      select: { id: true, name: true, phone: true }
    });
    if (worker) {
      topDeliveryWorker = { worker, successfulDeliveries: byWorker[0]._count._all };
    }
  }

  return {
    totalDeliveries,
    successfulDeliveries,
    failedDeliveries,
    averageDeliveryTimeMs,
    topDeliveryWorker
  };
};

const trendReport = async (monthsCount = 6) => {
  const now = new Date();
  const months = Array.from({ length: monthsCount }).map((_, idx) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (monthsCount - 1 - idx), 1);
    const from = new Date(d.getFullYear(), d.getMonth(), 1);
    const to = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
    return { label: d.toLocaleString("en-US", { month: "short" }), from, to };
  });

  const points = await Promise.all(
    months.map(async (m) => {
      const [sales, profit] = await Promise.all([
        salesReport({ from: m.from, to: m.to }),
        profitReport({ from: m.from, to: m.to })
      ]);
      return {
        month: m.label,
        sales: sales.totalInvoiced,
        profit: profit.netProfit
      };
    })
  );

  return points;
};

module.exports = {
  salesReport,
  productsReport,
  clientsReport,
  profitReport,
  expensesReport,
  deliveryPerformanceReport,
  trendReport
};
