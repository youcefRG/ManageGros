import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse, Paginated } from "../../api/types";
import type { Client, Invoice, Payment } from "../../api/models";
import { DataTable } from "../../components/DataTable";
import { useToast } from "../../components/ToastProvider";
import { formatCurrency } from "../../utils/formatCurrency";

export const PaymentsPage = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientFilter, setClientFilter] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  const [form, setForm] = useState({
    client_id: "",
    invoice_id: "",
    amount: 0,
    payment_method: "cash" as "cash" | "card" | "transfer" | "mobile_payment"
  });

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (clientFilter) q.set("clientId", clientFilter);
      const res = await apiClient.get<ApiResponse<Paginated<Payment>>>(`/payments?${q.toString()}`);
      setItems(res.data.data.items);
      setTotal(res.data.data.total);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, limit]);

  const loadRefs = async () => {
    const [clientsRes, invoicesRes] = await Promise.all([
      apiClient.get<ApiResponse<Paginated<Client>>>("/clients?page=1&limit=200"),
      apiClient.get<ApiResponse<Paginated<Invoice>>>("/invoices?page=1&limit=200")
    ]);
    setClients(clientsRes.data.data.items);
    setInvoices(invoicesRes.data.data.items);
  };

  const columns = useMemo(
    () => [
      { key: "client", header: "Client", render: (p: Payment) => p.client?.name ?? p.clientId },
      { key: "invoice", header: "Invoice", render: (p: Payment) => p.invoice?.id ?? p.invoiceId },
      { key: "amount", header: "Amount", render: (p: Payment) => formatCurrency(p.amount) },
      { key: "method", header: "Method", render: (p: Payment) => p.paymentMethod },
      { key: "date", header: "Date", render: (p: Payment) => new Date(p.paymentDate).toLocaleString() }
    ],
    []
  );

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }} justifyContent="space-between">
        <Typography variant="h5">Payments</Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <TextField
            size="small"
            placeholder="Filter by client ID..."
            value={clientFilter}
            onChange={(e) => setClientFilter(e.target.value)}
          />
          <Button
            variant="outlined"
            onClick={() => {
              setPage(1);
              load();
            }}
          >
            Apply
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={async () => {
              await loadRefs();
              setForm({ client_id: "", invoice_id: "", amount: 0, payment_method: "cash" });
              setOpen(true);
            }}
          >
            Register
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
        emptyText="No payments found"
        onPageChange={setPage}
        onRowsPerPageChange={(v) => {
          setLimit(v);
          setPage(1);
        }}
      />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Register payment</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1, display: "grid", gap: 2 }}>
            <FormControl>
              <InputLabel>Client</InputLabel>
              <Select label="Client" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
                {clients.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl>
              <InputLabel>Invoice</InputLabel>
              <Select label="Invoice" value={form.invoice_id} onChange={(e) => setForm({ ...form, invoice_id: e.target.value })}>
                {invoices
                  .filter((i) => (form.client_id ? i.order?.clientId === form.client_id : true))
                  .map((i) => (
                    <MenuItem key={i.id} value={i.id}>
                      {i.id} — {formatCurrency(i.totalAmount)} ({i.paymentStatus})
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
            <TextField label="Client ID (manual)" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })} />
            <TextField label="Invoice ID (manual)" value={form.invoice_id} onChange={(e) => setForm({ ...form, invoice_id: e.target.value })} />
            <TextField
              label="Amount"
              type="number"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
            />
            <FormControl>
              <InputLabel>Payment method</InputLabel>
              <Select
                label="Payment method"
                value={form.payment_method}
                onChange={(e) => setForm({ ...form, payment_method: e.target.value as any })}
              >
                <MenuItem value="cash">cash</MenuItem>
                <MenuItem value="card">card</MenuItem>
                <MenuItem value="transfer">transfer</MenuItem>
                <MenuItem value="mobile_payment">mobile_payment</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!form.client_id || !form.invoice_id || form.amount <= 0}
            onClick={async () => {
              try {
                await apiClient.post("/payments", form);
                showToast({ severity: "success", message: "Payment registered" });
                setOpen(false);
                await load();
              } catch (err: any) {
                showToast({ severity: "error", message: err?.response?.data?.message ?? "Payment failed" });
              }
            }}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

