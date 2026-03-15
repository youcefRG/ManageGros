import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse, Paginated } from "../../api/types";
import type { Expense } from "../../api/models";
import { DataTable } from "../../components/DataTable";
import { formatCurrency } from "../../utils/formatCurrency";

export const ExpensesPage = () => {
  const [items, setItems] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ category: "", description: "", amount: 0 });

  const load = async () => {
    const res = await apiClient.get<ApiResponse<Paginated<Expense>>>(`/expenses?page=${page}&limit=${limit}`);
    setItems(res.data.data.items);
    setTotal(res.data.data.total);
  };

  useEffect(() => {
    load();
  }, [page, limit]);

  const columns = useMemo(
    () => [
      { key: "category", header: "Category", render: (e: Expense) => e.category },
      { key: "desc", header: "Description", render: (e: Expense) => e.description ?? "—" },
      { key: "amount", header: "Amount", render: (e: Expense) => formatCurrency(e.amount) },
      { key: "date", header: "Date", render: (e: Expense) => new Date(e.expenseDate).toLocaleString() }
    ],
    []
  );

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }} justifyContent="space-between">
        <Typography variant="h5">Expenses</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setForm({ category: "", description: "", amount: 0 });
            setOpen(true);
          }}
        >
          Create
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
        <DialogTitle>Create expense</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1, display: "grid", gap: 2 }}>
            <TextField label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <TextField
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <TextField
              label="Amount"
              type="number"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!form.category || form.amount <= 0}
            onClick={async () => {
              await apiClient.post("/expenses", { category: form.category, description: form.description || undefined, amount: form.amount });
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

