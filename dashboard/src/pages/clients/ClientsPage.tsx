import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import HistoryIcon from "@mui/icons-material/History";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse, Paginated } from "../../api/types";
import type { Client, Order } from "../../api/models";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { DataTable } from "../../components/DataTable";
import { FormModal } from "../../components/FormModal";
import { useToast } from "../../components/ToastProvider";
import { formatCurrency } from "../../utils/formatCurrency";

type ClientInput = {
  name: string;
  phone: string;
  address: string;
  creditBalance?: number;
};

export const ClientsPage = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<Client[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Client | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<ClientInput>({ name: "", phone: "", address: "", creditBalance: 0 });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyClient, setHistoryClient] = useState<Client | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyOrders, setHistoryOrders] = useState<Order[]>([]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search) q.set("search", search);
      const res = await apiClient.get<ApiResponse<Paginated<Client>>>(`/clients?${q.toString()}`);
      setItems(res.data.data.items);
      setTotal(res.data.data.total);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Failed to load clients");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, limit]);

  const columns = useMemo(
    () => [
      { key: "name", header: "Name", render: (c: Client) => c.name },
      { key: "phone", header: "Phone", render: (c: Client) => c.phone },
      { key: "address", header: "Address", render: (c: Client) => c.address },
      { key: "credit", header: "Credit Balance", render: (c: Client) => formatCurrency(c.creditBalance) },
      {
        key: "actions",
        header: "Actions",
        render: (c: Client) => (
          <Stack direction="row" spacing={1}>
            <IconButton
              size="small"
              onClick={async () => {
                setHistoryClient(c);
                setHistoryOpen(true);
                setHistoryLoading(true);
                try {
                  const res = await apiClient.get<ApiResponse<Paginated<Order>>>(`/orders?page=1&limit=50&clientId=${c.id}`);
                  setHistoryOrders(res.data.data.items);
                } catch {
                  setHistoryOrders([]);
                } finally {
                  setHistoryLoading(false);
                }
              }}
            >
              <HistoryIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => {
                setEditing(c);
                setForm({
                  name: c.name,
                  phone: c.phone,
                  address: c.address,
                  creditBalance: Number(c.creditBalance) || 0
                });
                setOpen(true);
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              color="error"
              onClick={() => setConfirmDelete(c)}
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
        <Typography variant="h5">Clients</Typography>
        <Stack direction="row" spacing={1}>
          <TextField size="small" placeholder="Search clients..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button
            variant="outlined"
            onClick={async () => {
              setPage(1);
              await load();
            }}
          >
            Search
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditing(null);
              setForm({ name: "", phone: "", address: "", creditBalance: 0 });
              setOpen(true);
            }}
          >
            Add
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
        emptyText="No clients found"
        onPageChange={setPage}
        onRowsPerPageChange={(v) => {
          setLimit(v);
          setPage(1);
        }}
      />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit client" : "Add client"}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1, display: "grid", gap: 2 }}>
            <TextField label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <TextField label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={async () => {
              try {
                if (editing) await apiClient.put(`/clients/${editing.id}`, form);
                else await apiClient.post("/clients", form);
                showToast({ severity: "success", message: editing ? "Client updated" : "Client created" });
                setOpen(false);
                await load();
              } catch (err: any) {
                showToast({ severity: "error", message: err?.response?.data?.message ?? "Save failed" });
              }
            }}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete client"
        description={confirmDelete ? `Delete "${confirmDelete.name}"?` : ""}
        confirmText="Delete"
        loading={deleting}
        onClose={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          setDeleting(true);
          try {
            await apiClient.delete(`/clients/${confirmDelete.id}`);
            showToast({ severity: "success", message: "Client deleted" });
            setConfirmDelete(null);
            await load();
          } catch (err: any) {
            showToast({ severity: "error", message: err?.response?.data?.message ?? "Delete failed" });
          } finally {
            setDeleting(false);
          }
        }}
      />

      <FormModal
        open={historyOpen}
        title={historyClient ? `Order history — ${historyClient.name}` : "Order history"}
        onClose={() => setHistoryOpen(false)}
        maxWidth="md"
      >
        <Box sx={{ pt: 1, pb: 2 }}>
          <DataTable
            rows={historyOrders}
            columns={[
              { key: "id", header: "Order ID", render: (o: Order) => o.id },
              { key: "status", header: "Status", render: (o: Order) => o.status },
              { key: "date", header: "Date", render: (o: Order) => new Date(o.createdAt).toLocaleString() },
              { key: "total", header: "Total", render: (o: Order) => (o.invoice ? formatCurrency(o.invoice.totalAmount) : "—") }
            ]}
            page={1}
            rowsPerPage={50}
            total={historyOrders.length}
            loading={historyLoading}
            onPageChange={() => {}}
            onRowsPerPageChange={() => {}}
          />
        </Box>
      </FormModal>
    </Stack>
  );
};

