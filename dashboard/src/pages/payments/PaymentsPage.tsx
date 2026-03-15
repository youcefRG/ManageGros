import {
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
import type { Payment } from "../../api/models";
import { DataTable } from "../../components/DataTable";
import { formatCurrency } from "../../utils/formatCurrency";

export const PaymentsPage = () => {
  const [items, setItems] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    client_id: "",
    invoice_id: "",
    amount: 0,
    payment_method: "cash" as "cash" | "card" | "transfer" | "mobile_payment"
  });

  const load = async () => {
    const res = await apiClient.get<ApiResponse<Paginated<Payment>>>(`/payments?page=${page}&limit=${limit}`);
    setItems(res.data.data.items);
    setTotal(res.data.data.total);
  };

  useEffect(() => {
    load();
  }, [page, limit]);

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
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setForm({ client_id: "", invoice_id: "", amount: 0, payment_method: "cash" });
            setOpen(true);
          }}
        >
          Register
        </Button>
      </Stack>

      <DataTable
        rows={items}
        columns={columns}
        page={page}
        rowsPerPage={limit}
        total={total}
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
            <TextField label="Client ID" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })} />
            <TextField label="Invoice ID" value={form.invoice_id} onChange={(e) => setForm({ ...form, invoice_id: e.target.value })} />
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
              await apiClient.post("/payments", form);
              setOpen(false);
              await load();
            }}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

