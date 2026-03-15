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
import type { Invoice } from "../../api/models";
import { DataTable } from "../../components/DataTable";
import { formatCurrency } from "../../utils/formatCurrency";

export const InvoicesPage = () => {
  const [items, setItems] = useState<Invoice[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [open, setOpen] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<"paid" | "unpaid" | "partial">("unpaid");

  const load = async () => {
    const res = await apiClient.get<ApiResponse<Paginated<Invoice>>>(`/invoices?page=${page}&limit=${limit}`);
    setItems(res.data.data.items);
    setTotal(res.data.data.total);
  };

  useEffect(() => {
    load();
  }, [page, limit]);

  const columns = useMemo(
    () => [
      { key: "id", header: "Invoice ID", render: (i: Invoice) => i.id },
      { key: "order", header: "Order ID", render: (i: Invoice) => i.orderId },
      { key: "total", header: "Total Amount", render: (i: Invoice) => formatCurrency(i.totalAmount) },
      { key: "status", header: "Payment Status", render: (i: Invoice) => i.paymentStatus },
      { key: "date", header: "Date", render: (i: Invoice) => new Date(i.createdAt).toLocaleString() }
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
            setOrderId("");
            setPaymentStatus("unpaid");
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
        <DialogTitle>Create invoice</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1, display: "grid", gap: 2 }}>
            <TextField label="Order ID" value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="Order cuid" />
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
              await apiClient.post("/invoices", { orderId, paymentStatus });
              setOpen(false);
              await load();
            }}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

