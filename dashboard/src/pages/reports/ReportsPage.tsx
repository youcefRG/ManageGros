import { Box, Paper, Stack, Typography } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse } from "../../api/types";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency } from "../../utils/formatCurrency";

type SalesReport = {
  totalInvoiced: string;
  invoicesCount: number;
};

type ProductReportItem = { name: string; soldQuantity: number; estimatedRevenue: string };

type ProfitReport = {
  totalSales: string;
  totalPayments: string;
  totalExpenses: string;
  netProfit: string;
};

type ExpensesReport = {
  totalExpenses: string;
  expensesCount: number;
  byCategory: Array<{ category: string; count: number; totalAmount: string }>;
};

type DeliveryPerformanceReport = {
  totalDeliveries: number;
  successfulDeliveries: number;
  failedDeliveries: number;
  averageDeliveryTimeMs: number;
  topDeliveryWorker: null | { worker: { id: string; name: string; phone: string }; successfulDeliveries: number };
};

export const ReportsPage = () => {
  const [sales, setSales] = useState<SalesReport | null>(null);
  const [products, setProducts] = useState<ProductReportItem[]>([]);
  const [profit, setProfit] = useState<ProfitReport | null>(null);
  const [expenses, setExpenses] = useState<ExpensesReport | null>(null);
  const [deliveryPerf, setDeliveryPerf] = useState<DeliveryPerformanceReport | null>(null);
  const [trend, setTrend] = useState<Array<{ month: string; sales: number; profit: number }>>([]);

  useEffect(() => {
    const run = async () => {
      const [salesRes, prodRes, profitRes, expRes, delRes] = await Promise.all([
        apiClient.get<ApiResponse<{ report: SalesReport }>>("/reports/sales"),
        apiClient.get<ApiResponse<{ report: { items: ProductReportItem[] } }>>("/reports/products"),
        apiClient.get<ApiResponse<{ report: ProfitReport }>>("/reports/profit"),
        apiClient.get<ApiResponse<{ report: ExpensesReport }>>("/reports/expenses"),
        apiClient.get<ApiResponse<{ report: DeliveryPerformanceReport }>>("/reports/delivery-performance")
      ]);

      setSales(salesRes.data.data.report);
      setProducts(prodRes.data.data.report.items);
      setProfit(profitRes.data.data.report);
      setExpenses(expRes.data.data.report);
      setDeliveryPerf(delRes.data.data.report);

      const now = new Date();
      const months = Array.from({ length: 6 }).map((_, idx) => {
        const d = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
        const from = new Date(d.getFullYear(), d.getMonth(), 1);
        const to = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
        return { label: d.toLocaleString(undefined, { month: "short" }), from, to };
      });

      const points = await Promise.all(
        months.map(async (m) => {
          const [mSales, mProfit] = await Promise.all([
            apiClient.get<ApiResponse<{ report: SalesReport }>>(
              `/reports/sales?from=${encodeURIComponent(m.from.toISOString())}&to=${encodeURIComponent(m.to.toISOString())}`
            ),
            apiClient.get<ApiResponse<{ report: ProfitReport }>>(
              `/reports/profit?from=${encodeURIComponent(m.from.toISOString())}&to=${encodeURIComponent(m.to.toISOString())}`
            )
          ]);
          return {
            month: m.label,
            sales: Number(mSales.data.data.report.totalInvoiced) || 0,
            profit: Number(mProfit.data.data.report.netProfit) || 0
          };
        })
      );

      setTrend(points);
    };
    run();
  }, []);

  const topProducts = useMemo(
    () =>
      [...products]
        .sort((a, b) => (Number(b.estimatedRevenue) || 0) - (Number(a.estimatedRevenue) || 0))
        .slice(0, 10)
        .map((p) => ({ name: p.name, revenue: Number(p.estimatedRevenue) || 0, soldQuantity: p.soldQuantity })),
    [products]
  );

  const expensesByCategory = useMemo(
    () =>
      (expenses?.byCategory ?? [])
        .map((c) => ({ category: c.category, total: Number(c.totalAmount) || 0 }))
        .sort((a, b) => b.total - a.total),
    [expenses]
  );

  return (
    <Stack spacing={2}>
      <Typography variant="h5">Reports</Typography>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "7fr 5fr" }, gap: 2 }}>
          <Paper variant="outlined" sx={{ p: 2, height: 340 }}>
            <Typography variant="subtitle1" sx={{ mb: 2 }}>
              Sales & Profit Trend (Last 6 months)
            </Typography>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(v: any, name: any) => [formatCurrency(v), name]} />
                <Line type="monotone" dataKey="sales" stroke="#1976d2" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="profit" stroke="#2e7d32" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>

          <Paper variant="outlined" sx={{ p: 2, height: 340 }}>
            <Typography variant="subtitle1" sx={{ mb: 2 }}>
              Product Performance (Top 10)
            </Typography>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" hide />
                <YAxis />
                <Tooltip formatter={(v: any, name: any) => (name === "revenue" ? [formatCurrency(v), "revenue"] : [v, name])} />
                <Bar dataKey="revenue" fill="#1565c0" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" }, gap: 2 }}>
          <Paper variant="outlined" sx={{ p: 2, height: 320 }}>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              Profit Summary
            </Typography>
            <Stack spacing={0.5}>
              <Typography variant="body2">Total Sales: {formatCurrency(profit?.totalSales ?? 0)}</Typography>
              <Typography variant="body2">Total Payments: {formatCurrency(profit?.totalPayments ?? 0)}</Typography>
              <Typography variant="body2">Total Expenses: {formatCurrency(profit?.totalExpenses ?? 0)}</Typography>
              <Typography variant="body1" sx={{ mt: 1 }}>
                Net Profit: {formatCurrency(profit?.netProfit ?? 0)}
              </Typography>
            </Stack>
            <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
              Expenses by category
            </Typography>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={expensesByCategory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip formatter={(v: any) => formatCurrency(v)} />
                <Bar dataKey="total" fill="#d32f2f" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>

          <Paper variant="outlined" sx={{ p: 2, height: 320 }}>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              Delivery Performance
            </Typography>
            <Stack spacing={0.5}>
              <Typography variant="body2">Total deliveries: {deliveryPerf?.totalDeliveries ?? "—"}</Typography>
              <Typography variant="body2">Successful: {deliveryPerf?.successfulDeliveries ?? "—"}</Typography>
              <Typography variant="body2">Failed: {deliveryPerf?.failedDeliveries ?? "—"}</Typography>
              <Typography variant="body2">
                Avg delivery time:{" "}
                {deliveryPerf ? Math.round(deliveryPerf.averageDeliveryTimeMs / 60000) + " min" : "—"}
              </Typography>
              <Typography variant="body2">
                Top worker:{" "}
                {deliveryPerf?.topDeliveryWorker
                  ? `${deliveryPerf.topDeliveryWorker.worker.name} (${deliveryPerf.topDeliveryWorker.successfulDeliveries})`
                  : "—"}
              </Typography>
            </Stack>
            <Typography variant="subtitle2" sx={{ mt: 2 }}>
              Current Sales Snapshot
            </Typography>
            <Stack spacing={0.5}>
              <Typography variant="body2">Total invoiced: {formatCurrency(sales?.totalInvoiced ?? 0)}</Typography>
              <Typography variant="body2">Invoices count: {sales?.invoicesCount ?? "—"}</Typography>
            </Stack>
          </Paper>
      </Box>
    </Stack>
  );
};

