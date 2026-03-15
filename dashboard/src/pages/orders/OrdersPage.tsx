import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import type { SelectChangeEvent } from "@mui/material/Select";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse, Paginated } from "../../api/types";
import type { Client, Order, Product } from "../../api/models";
import { DataTable } from "../../components/DataTable";
import { FormModal } from "../../components/FormModal";
import { useToast } from "../../components/ToastProvider";
import { formatCurrency } from "../../utils/formatCurrency";
import { useAuth } from "../../hooks/useAuth";

type OrderStatus = "pending" | "preparing" | "delivering" | "completed";

type OrderCreateInput = {
  clientId: string;
  workerId?: string;
  items: Array<{ productId: string; quantity: number }>;
};

export const OrdersPage = () => {
  const { showToast } = useToast();
  const { user } = useAuth();
  const [items, setItems] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [workers, setWorkers] = useState<Array<{ id: string; name: string; phone: string }>>([]);
  const [orderForm, setOrderForm] = useState<OrderCreateInput>({
    clientId: "",
    workerId: "",
    items: [{ productId: "", quantity: 1 }]
  });
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsOrder, setDetailsOrder] = useState<Order | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (status) q.set("status", status);
      const res = await apiClient.get<ApiResponse<Paginated<Order>>>(`/orders?${q.toString()}`);
      setItems(res.data.data.items);
      setTotal(res.data.data.total);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, limit, status]);

  const loadRefs = async () => {
    const [clientsRes, productsRes] = await Promise.all([
      apiClient.get<ApiResponse<Paginated<Client>>>("/clients?page=1&limit=100"),
      apiClient.get<ApiResponse<Paginated<Product>>>("/products?page=1&limit=100")
    ]);
    setClients(clientsRes.data.data.items);
    setProducts(productsRes.data.data.items);

    if (user?.role === "admin") {
      const workersRes = await apiClient.get<ApiResponse<Paginated<any>>>("/users?page=1&limit=100&role=delivery_worker");
      setWorkers(workersRes.data.data.items);
    } else {
      setWorkers([]);
    }
  };

  const columns = useMemo(
    () => [
      { key: "id", header: "Order ID", render: (o: Order) => o.id },
      { key: "client", header: "Client", render: (o: Order) => o.client?.name ?? o.clientId },
      { key: "status", header: "Status", render: (o: Order) => o.status },
      { key: "date", header: "Date", render: (o: Order) => new Date(o.createdAt).toLocaleString() },
      { key: "total", header: "Total", render: (o: Order) => (o.invoice ? formatCurrency(o.invoice.totalAmount) : "—") },
      {
        key: "details",
        header: "Details",
        render: (o: Order) => (
          <IconButton
            size="small"
            onClick={async () => {
              setDetailsOpen(true);
              setDetailsLoading(true);
              try {
                const res = await apiClient.get<ApiResponse<{ order: Order }>>(`/orders/${o.id}`);
                setDetailsOrder(res.data.data.order);
              } catch (err: any) {
                showToast({ severity: "error", message: err?.response?.data?.message ?? "Failed to load order" });
                setDetailsOrder(null);
              } finally {
                setDetailsLoading(false);
              }
            }}
          >
            <VisibilityIcon fontSize="small" />
          </IconButton>
        )
      },
      {
        key: "update",
        header: "Update Status",
        render: (o: Order) => (
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <Select
              value={o.status}
              onChange={async (e: SelectChangeEvent) => {
                const next = e.target.value as OrderStatus;
                try {
                  await apiClient.put(`/orders/${o.id}`, { status: next });
                  showToast({ severity: "success", message: "Order updated" });
                  await load();
                } catch (err: any) {
                  showToast({ severity: "error", message: err?.response?.data?.message ?? "Update failed" });
                }
              }}
            >
              <MenuItem value="pending">pending</MenuItem>
              <MenuItem value="preparing">preparing</MenuItem>
              <MenuItem value="delivering">delivering</MenuItem>
              <MenuItem value="completed">completed</MenuItem>
            </Select>
          </FormControl>
        )
      }
    ],
    [items]
  );

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }} justifyContent="space-between">
        <Typography variant="h5">Orders</Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={status}
              onChange={(e) => {
                setPage(1);
                setStatus(e.target.value as any);
              }}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="pending">pending</MenuItem>
              <MenuItem value="preparing">preparing</MenuItem>
              <MenuItem value="delivering">delivering</MenuItem>
              <MenuItem value="completed">completed</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={async () => {
              await loadRefs();
              setOrderForm({ clientId: "", workerId: "", items: [{ productId: "", quantity: 1 }] });
              setOpen(true);
            }}
          >
            New Order
          </Button>
        </Stack>
      </Stack>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <DataTable
        rows={items}
        columns={columns}
        page={page}
        rowsPerPage={limit}
        total={total}
        loading={loading}
        emptyText="No orders found"
        onPageChange={setPage}
        onRowsPerPageChange={(v) => {
          setLimit(v);
          setPage(1);
        }}
      />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Create order</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1, display: "grid", gap: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Client</InputLabel>
              <Select
                label="Client"
                value={orderForm.clientId}
                onChange={(e) => setOrderForm({ ...orderForm, clientId: e.target.value })}
              >
                {clients.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {user?.role === "admin" ? (
              <FormControl fullWidth>
                <InputLabel>Delivery worker (optional)</InputLabel>
                <Select
                  label="Delivery worker (optional)"
                  value={orderForm.workerId ?? ""}
                  onChange={(e) => setOrderForm({ ...orderForm, workerId: e.target.value })}
                >
                  <MenuItem value="">Auto</MenuItem>
                  {workers.map((w) => (
                    <MenuItem key={w.id} value={w.id}>
                      {w.name} ({w.phone})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            ) : null}

            <Typography variant="subtitle2">Items</Typography>
            {orderForm.items.map((it, idx) => (
              <Box key={idx} sx={{ display: "grid", gridTemplateColumns: "1fr 140px 40px", gap: 1 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Product</InputLabel>
                  <Select
                    label="Product"
                    value={it.productId}
                    onChange={(e) => {
                      const next = [...orderForm.items];
                      next[idx] = { ...next[idx], productId: e.target.value };
                      setOrderForm({ ...orderForm, items: next });
                    }}
                  >
                    {products.map((p) => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.name} ({p.category})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  size="small"
                  label="Qty"
                  type="number"
                  value={it.quantity}
                  onChange={(e) => {
                    const next = [...orderForm.items];
                    next[idx] = { ...next[idx], quantity: Number(e.target.value) };
                    setOrderForm({ ...orderForm, items: next });
                  }}
                />
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => {
                    const next = orderForm.items.filter((_, i) => i !== idx);
                    setOrderForm({ ...orderForm, items: next.length ? next : [{ productId: "", quantity: 1 }] });
                  }}
                >
                  ×
                </IconButton>
              </Box>
            ))}
            <Button
              variant="outlined"
              onClick={() => setOrderForm({ ...orderForm, items: [...orderForm.items, { productId: "", quantity: 1 }] })}
              sx={{ width: "fit-content" }}
            >
              Add item
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={async () => {
              try {
                const payload: any = { clientId: orderForm.clientId, items: orderForm.items };
                if (user?.role === "admin" && orderForm.workerId) payload.workerId = orderForm.workerId;
                await apiClient.post("/orders", payload);
                showToast({ severity: "success", message: "Order created" });
                setOpen(false);
                await load();
              } catch (err: any) {
                showToast({ severity: "error", message: err?.response?.data?.message ?? "Create failed" });
              }
            }}
            disabled={!orderForm.clientId || orderForm.items.some((i) => !i.productId || i.quantity <= 0)}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      <FormModal open={detailsOpen} title="Order details" onClose={() => setDetailsOpen(false)} maxWidth="md">
        <Box sx={{ pt: 1, pb: 2, display: "grid", gap: 1.5 }}>
          {detailsLoading ? <Alert severity="info">Loading...</Alert> : null}
          {detailsOrder ? (
            <>
              <Typography variant="body2">Order ID: {detailsOrder.id}</Typography>
              <Typography variant="body2">Client: {detailsOrder.client?.name ?? detailsOrder.clientId}</Typography>
              <Typography variant="body2">Status: {detailsOrder.status}</Typography>
              <Typography variant="body2">Worker: {detailsOrder.worker?.name ?? detailsOrder.workerId}</Typography>
              <Typography variant="body2">Date: {new Date(detailsOrder.createdAt).toLocaleString()}</Typography>
              <Typography variant="subtitle2" sx={{ mt: 1 }}>
                Items
              </Typography>
              <DataTable
                rows={detailsOrder.items ?? []}
                columns={[
                  { key: "product", header: "Product", render: (it: any) => it.product?.name ?? it.productId },
                  { key: "qty", header: "Qty", render: (it: any) => it.quantity },
                  { key: "unit", header: "Unit", render: (it: any) => formatCurrency(it.product?.salePrice ?? 0) },
                  { key: "total", header: "Total", render: (it: any) => formatCurrency((it.product?.salePrice ?? 0) * it.quantity) }
                ]}
                page={1}
                rowsPerPage={50}
                total={(detailsOrder.items ?? []).length}
                onPageChange={() => {}}
                onRowsPerPageChange={() => {}}
              />
            </>
          ) : null}
        </Box>
      </FormModal>
    </Stack>
  );
};

