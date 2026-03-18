import {
  Alert,
  Box,
  Button,
  Chip,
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
  Typography,
  Divider,
  List,
  ListItem,
  ListItemText
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse, Paginated } from "../../api/types";
import type { Client, Order, Product, User } from "../../api/models";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { DataTable } from "../../components/DataTable";
import { useToast } from "../../components/ToastProvider";
import { formatCurrency } from "../../utils/formatCurrency";

type OrderItemInput = { productId: string; quantity: number };
type OrderCreateInput = { clientId: string; workerId: string; items: OrderItemInput[] };

export const OrdersPage = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [workers, setWorkers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [status, setStatus] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState<OrderCreateInput>({
    clientId: "",
    workerId: "",
    items: [{ productId: "", quantity: 1 }]
  });

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsOrder, setDetailsOrder] = useState<Order | null>(null);
  const [updating, setUpdating] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState<Order | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Order | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const loadLookups = async () => {
    try {
      const [clientsRes, usersRes, productsRes] = await Promise.all([
        apiClient.get<ApiResponse<Paginated<Client>>>("/clients?limit=200"),
        apiClient.get<ApiResponse<Paginated<User>>>("/users?limit=200"),
        apiClient.get<ApiResponse<Paginated<Product>>>("/products?limit=500")
      ]);
      setClients(clientsRes.data.data.items);
      setWorkers(usersRes.data.data.items);
      setProducts(productsRes.data.data.items);
    } catch {
      setClients([]);
      setWorkers([]);
      setProducts([]);
    }
  };

  const refreshDetails = async (id: string) => {
    setDetailsLoading(true);
    try {
      const res = await apiClient.get<ApiResponse<{ order: Order }>>(`/orders/${id}`);
      setDetailsOrder(res.data.data.order);
    } catch (err: any) {
      showToast({ severity: "error", message: err?.response?.data?.message ?? "Failed to load order" });
      setDetailsOrder(null);
    } finally {
      setDetailsLoading(false);
    }
  };

  const createOrder = async () => {
    const uniqueProductIds = new Set(createForm.items.filter((i) => i.productId).map((i) => i.productId));
    if (!createForm.clientId) return;
    if (createForm.items.length === 0) return;
    if (createForm.items.some((i) => !i.productId || i.quantity <= 0)) return;
    if (uniqueProductIds.size !== createForm.items.length) {
      showToast({ severity: "error", message: "Duplicate product in items" });
      return;
    }

    setCreating(true);
    try {
      const payload: any = {
        clientId: createForm.clientId,
        items: createForm.items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
      };
      if (createForm.workerId) payload.workerId = createForm.workerId;
      await apiClient.post("/orders", payload);
      showToast({ severity: "success", message: "Order created" });
      setCreateOpen(false);
      setCreateForm({ clientId: "", workerId: "", items: [{ productId: "", quantity: 1 }] });
      await load();
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Create failed";
      const detail = err?.response?.data?.details?.[0]?.message;
      showToast({ severity: "error", message: detail ? `${msg}: ${detail}` : msg });
    } finally {
      setCreating(false);
    }
  };

  const deleteOrder = async (id: string) => {
    setDeleting(true);
    try {
      await apiClient.delete(`/orders/${id}`);
      showToast({ severity: "success", message: "Order deleted" });
      await load();
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Delete failed";
      const detail = err?.response?.data?.details?.[0]?.message;
      showToast({ severity: "error", message: detail ? `${msg}: ${detail}` : msg });
    } finally {
      setDeleting(false);
    }
  };

  const updateStatus = async (id: string, nextStatus: Order["status"]) => {
    setUpdating(true);
    try {
      await apiClient.put(`/orders/${id}`, { status: nextStatus });
      showToast({ severity: "success", message: "Order updated" });
      await load();
      if (detailsOrder?.id === id) {
        await refreshDetails(id);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Update failed";
      const detail = err?.response?.data?.details?.[0]?.message;
      showToast({ severity: "error", message: detail ? `${msg}: ${detail}` : msg });
    } finally {
      setUpdating(false);
    }
  };

  useEffect(() => {
    load();
    loadLookups();
  }, [page, limit, status]);

  const columns = useMemo(
    () => [
      { key: "id", header: "Order ID", render: (o: Order) => <Typography variant="caption" sx={{ fontFamily: "monospace" }}>{o.id}</Typography> },
      { key: "client", header: "Client", render: (o: Order) => o.client?.name ?? o.clientId },
      {
        key: "status",
        header: "Status",
        render: (o: Order) => (
          <Chip
            label={o.status.toUpperCase()}
            size="small"
            sx={{
              bgcolor:
                o.status === "completed"
                  ? "#4caf50"
                  : o.status === "prepared"
                  ? "#4caf50"
                  : o.status === "delivering"
                  ? "#2196f3"
                  : o.status === "preparing"
                  ? "#ff9800"
                  : "#9e9e9e",
              color: "white"
            }}
          />
        )
      },
      { key: "date", header: "Date", render: (o: Order) => new Date(o.createdAt).toLocaleString() },
      { key: "total", header: "Total", render: (o: Order) => (o.invoice ? formatCurrency(o.invoice.totalAmount) : "—") },
      {
        key: "actions",
        header: "Actions",
        render: (o: Order) => (
          <Stack direction="row" spacing={1}>
            <IconButton
              size="small"
              onClick={async () => {
                setDetailsOpen(true);
                await refreshDetails(o.id);
              }}
            >
              <VisibilityIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              color="error"
              onClick={() => setConfirmDelete(o)}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Stack>
        )
      }
    ],
    []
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
              <MenuItem value="prepared">prepared</MenuItem>
              <MenuItem value="delivering">delivering</MenuItem>
              <MenuItem value="completed">completed</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setCreateForm({ clientId: "", workerId: "", items: [{ productId: "", quantity: 1 }] });
              setCreateOpen(true);
            }}
          >
            Add Order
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

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Add order</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <FormControl fullWidth>
                <InputLabel>Client</InputLabel>
                <Select
                  label="Client"
                  value={createForm.clientId}
                  onChange={(e) => setCreateForm({ ...createForm, clientId: e.target.value })}
                >
                  {clients.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Worker (optional)</InputLabel>
                <Select
                  label="Worker (optional)"
                  value={createForm.workerId}
                  onChange={(e) => setCreateForm({ ...createForm, workerId: e.target.value })}
                >
                  <MenuItem value="">Auto</MenuItem>
                  {workers.map((u) => (
                    <MenuItem key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>

            <Divider />
            <Typography variant="subtitle2">Items</Typography>
            <Stack spacing={1}>
              {createForm.items.map((it, idx) => (
                <Stack key={idx} direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
                  <FormControl fullWidth>
                    <InputLabel>Product</InputLabel>
                    <Select
                      label="Product"
                      value={it.productId}
                      onChange={(e) => {
                        const next = [...createForm.items];
                        next[idx] = { ...next[idx], productId: e.target.value as string };
                        setCreateForm({ ...createForm, items: next });
                      }}
                    >
                      {products.map((p) => (
                        <MenuItem key={p.id} value={p.id}>
                          {p.name} (Stock: {p.stockQuantity})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <TextField
                    label="Qty"
                    type="number"
                    value={it.quantity}
                    onChange={(e) => {
                      const next = [...createForm.items];
                      next[idx] = { ...next[idx], quantity: Number(e.target.value) };
                      setCreateForm({ ...createForm, items: next });
                    }}
                    sx={{ width: { xs: "100%", sm: 140 } }}
                  />
                  <Button
                    color="error"
                    disabled={createForm.items.length === 1}
                    onClick={() => {
                      const next = createForm.items.filter((_, i) => i !== idx);
                      setCreateForm({ ...createForm, items: next });
                    }}
                  >
                    Remove
                  </Button>
                </Stack>
              ))}
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setCreateForm({ ...createForm, items: [...createForm.items, { productId: "", quantity: 1 }] })}
              >
                Add Item
              </Button>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={createOrder}
            disabled={
              creating ||
              !createForm.clientId ||
              createForm.items.length === 0 ||
              createForm.items.some((i) => !i.productId || i.quantity <= 0)
            }
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Order Details</DialogTitle>
        <DialogContent dividers>
          {detailsLoading ? (
            <Typography>Loading...</Typography>
          ) : detailsOrder ? (
            <Stack spacing={2}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Order ID</Typography>
                <Typography variant="body2">{detailsOrder.id}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Client</Typography>
                <Typography variant="body2">{detailsOrder.client?.name} ({detailsOrder.client?.phone})</Typography>
              </Box>
              <Box sx={{ display: "grid", gap: 1 }}>
                <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                <FormControl size="small">
                  <Select
                    value={detailsOrder.status}
                    onChange={(e) => {
                      const next = e.target.value as Order["status"];
                      setDetailsOrder({ ...detailsOrder, status: next });
                    }}
                  >
                    <MenuItem value="pending">pending</MenuItem>
                    <MenuItem value="preparing">preparing</MenuItem>
                    <MenuItem value="prepared">prepared</MenuItem>
                    <MenuItem value="delivering">delivering</MenuItem>
                    <MenuItem value="completed">completed</MenuItem>
                  </Select>
                </FormControl>
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  <Button
                    variant="outlined"
                    color="error"
                    disabled={updating || detailsOrder.status === "completed"}
                    onClick={() => setConfirmCancel(detailsOrder)}
                  >
                    Set Pending
                  </Button>
                  <Button
                    variant="contained"
                    disabled={updating}
                    onClick={() => updateStatus(detailsOrder.id, detailsOrder.status)}
                  >
                    Save Status
                  </Button>
                </Stack>
              </Box>
              <Divider />
              <Typography variant="subtitle2">Items</Typography>
              <List dense>
                {detailsOrder.items?.map((item, idx) => (
                  <ListItem key={idx}>
                    <ListItemText
                      primary={item.product?.name || item.productId}
                      secondary={`Quantity: ${item.quantity}`}
                    />
                  </ListItem>
                ))}
              </List>
              {detailsOrder.invoice && (
                <>
                  <Divider />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="subtitle1">Total Amount</Typography>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {formatCurrency(detailsOrder.invoice.totalAmount)}
                    </Typography>
                  </Box>
                </>
              )}
            </Stack>
          ) : (
            <Typography>No details found</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmCancel)}
        title="Change status"
        description="Set this order back to pending?"
        confirmText="Confirm"
        loading={updating}
        onClose={() => setConfirmCancel(null)}
        onConfirm={async () => {
          if (!confirmCancel) return;
          const id = confirmCancel.id;
          setConfirmCancel(null);
          await updateStatus(id, "pending");
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete order"
        description="Delete this order? This is allowed only if status is pending or preparing."
        confirmText="Delete"
        loading={deleting}
        onClose={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          const id = confirmDelete.id;
          setConfirmDelete(null);
          await deleteOrder(id);
        }}
      />
    </Stack>
  );
};

