import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import PaymentsIcon from "@mui/icons-material/Payments";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse, Paginated } from "../../api/types";
import type { Invoice, Order } from "../../api/models";
import { DataTable } from "../../components/DataTable";
import { formatCurrency } from "../../utils/formatCurrency";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../components/ToastProvider";

export const InvoicesPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<Invoice[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [open, setOpen] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<"paid" | "unpaid" | "partial">("unpaid");
  const [createError, setCreateError] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<ApiResponse<Paginated<Invoice>>>(`/invoices?page=${page}&limit=${limit}`);
      setItems(res.data.data.items);
      setTotal(res.data.data.total);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Failed to load invoices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, limit]);

  const loadOrders = async () => {
    const res = await apiClient.get<ApiResponse<Paginated<Order>>>(`/orders?page=1&limit=100`);
    setOrders(res.data.data.items);
  };

  const canCreate = user?.role === "admin" || user?.role === "stock_manager";

  const columns = useMemo(
    () => [
      { key: "id", header: "Invoice ID", render: (i: Invoice) => i.id },
      { key: "client", header: "Client", render: (i: Invoice) => i.order?.client?.name ?? i.order?.clientId ?? "—" },
      { key: "order", header: "Order ID", render: (i: Invoice) => i.orderId },
      { key: "total", header: "Total Amount", render: (i: Invoice) => formatCurrency(i.totalAmount) },
      { key: "status", header: "Payment Status", render: (i: Invoice) => i.paymentStatus },
      { key: "date", header: "Date", render: (i: Invoice) => new Date(i.createdAt).toLocaleString() },
      {
        key: "pay",
        header: "Pay",
        render: (i: Invoice) => (
          <IconButton
            size="small"
            disabled={!canCreate || i.paymentStatus === "paid"}
            onClick={async () => {
              try {
                const invoiceId = i.id;
                const clientId = i.order?.clientId ?? i.order?.client?.id;
                if (!clientId) {
                  showToast({ severity: "error", message: "Client not found on invoice" });
                  return;
                }

                const paymentsRes = await apiClient.get<ApiResponse<Paginated<any>>>(
                  `/payments?page=1&limit=200&invoiceId=${encodeURIComponent(invoiceId)}`
                );
                const paid = (paymentsRes.data.data.items ?? []).reduce(
                  (sum: number, p: any) => sum + (Number(p.amount) || 0),
                  0
                );
                const totalAmount = Number(i.totalAmount) || 0;
                const remaining = Math.max(0, totalAmount - paid);

                if (remaining <= 0) {
                  showToast({ severity: "info", message: "Invoice already paid" });
                  return;
                }

                await apiClient.post("/payments", {
                  client_id: clientId,
                  invoice_id: invoiceId,
                  amount: remaining,
                  payment_method: "cash"
                });
                showToast({ severity: "success", message: "Invoice paid" });
                await load();
              } catch (err: any) {
                showToast({ severity: "error", message: err?.response?.data?.message ?? "Payment failed" });
              }
            }}
          >
            <PaymentsIcon fontSize="small" />
          </IconButton>
        )
      },
      {
        key: "pdf",
        header: "PDF",
        render: (i: Invoice) => (
          <IconButton
            size="small"
            onClick={async () => {
              try {
                const res = await apiClient.get(`/invoices/${i.id}/pdf`, { responseType: "blob" });
                const blob = new Blob([res.data], { type: "application/pdf" });
                const url = URL.createObjectURL(blob);
                window.open(url, "_blank", "noopener,noreferrer");
                setTimeout(() => URL.revokeObjectURL(url), 30_000);
              } catch (err: any) {
                showToast({ severity: "error", message: err?.response?.data?.message ?? "PDF download failed" });
              }
            }}
          >
            <PictureAsPdfIcon fontSize="small" />
          </IconButton>
        )
      }
    ],
    []
  );

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }} justifyContent="space-between">
        <Typography variant="h5">Invoices</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setCreateError(null);
            setOrderId("");
            setPaymentStatus("unpaid");
            loadOrders();
            setOpen(true);
          }}
          disabled={!canCreate}
        >
          Create
        </Button>
      </Stack>

      {!canCreate ? (
        <Alert severity="info">Only admin or stock manager can create invoices.</Alert>
      ) : null}

      {error ? <Alert severity="error">{error}</Alert> : null}

      <DataTable
        rows={items}
        columns={columns}
        page={page}
        rowsPerPage={limit}
        total={total}
        loading={loading}
        emptyText="No invoices found"
        onPageChange={setPage}
        onRowsPerPageChange={(v) => {
          setLimit(v);
          setPage(1);
        }}
      />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Create invoice</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1, display: "grid", gap: 2 }}>
            {createError ? <Alert severity="error">{createError}</Alert> : null}
            <FormControl>
              <InputLabel>Order</InputLabel>
              <Select label="Order" value={orderId} onChange={(e) => setOrderId(e.target.value as string)}>
                {orders
                  .filter((o) => !o.invoice)
                  .map((o) => (
                    <MenuItem key={o.id} value={o.id}>
                      {o.id} {o.client?.name ? `— ${o.client.name}` : ""}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
            <TextField
              label="Order ID (manual)"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Paste Order cuid if needed"
            />
            <FormControl>
              <InputLabel>Payment status</InputLabel>
              <Select label="Payment status" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as any)}>
                <MenuItem value="unpaid">unpaid</MenuItem>
                <MenuItem value="partial">partial</MenuItem>
                <MenuItem value="paid">paid</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!orderId}
            onClick={async () => {
              setCreateError(null);
              try {
                await apiClient.post("/invoices", { orderId, paymentStatus });
                showToast({ severity: "success", message: "Invoice created" });
                setOpen(false);
                await load();
              } catch (err: any) {
                setCreateError(err?.response?.data?.message ?? "Failed to create invoice");
              }
            }}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

