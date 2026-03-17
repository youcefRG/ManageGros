import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
  MenuItem,
  Select,
  FormControl,
  InputLabel
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PaymentIcon from "@mui/icons-material/Payment";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse, Paginated } from "../../api/types";
import type { Supplier, SupplierInvoice } from "../../api/models";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { DataTable } from "../../components/DataTable";
import { useToast } from "../../components/ToastProvider";
import { formatCurrency } from "../../utils/formatCurrency";

type InvoiceInput = {
  supplierId: string;
  invoiceNumber: string;
  totalAmount: number;
  paidAmount: number;
  dueDate: string;
};

export const SupplierInvoicesPage = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<SupplierInvoice[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [status, setStatus] = useState<string>("");
  const [supplierId, setSupplierId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierInvoice | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<SupplierInvoice | null>(null);
  const [deleting, setDeleting] = useState(false);
  
  const [payOpen, setPayOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<SupplierInvoice | null>(null);
  const [payAmount, setPayAmount] = useState(0);

  const [form, setForm] = useState<InvoiceInput>({
    supplierId: "",
    invoiceNumber: "",
    totalAmount: 0,
    paidAmount: 0,
    dueDate: ""
  });

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (status) q.set("status", status);
      if (supplierId) q.set("supplierId", supplierId);
      const res = await apiClient.get<ApiResponse<Paginated<SupplierInvoice>>>(`/supplier-invoices?${q.toString()}`);
      setItems(res.data.data.items);
      setTotal(res.data.data.total);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Failed to load invoices");
    } finally {
      setLoading(false);
    }
  };

  const loadSuppliers = async () => {
    try {
      const res = await apiClient.get<ApiResponse<Paginated<Supplier>>>("/suppliers?limit=100");
      setSuppliers(res.data.data.items);
    } catch (err) {
      console.error("Failed to load suppliers");
    }
  };

  useEffect(() => {
    load();
    loadSuppliers();
  }, [page, limit, status, supplierId]);

  const columns = useMemo(
    () => [
      { key: "invoiceNumber", header: "Invoice #", render: (inv: SupplierInvoice) => inv.invoiceNumber },
      { key: "supplier", header: "Supplier", render: (inv: SupplierInvoice) => (inv as any).supplier?.name || inv.supplierId },
      { 
        key: "total", 
        header: "Total", 
        render: (inv: SupplierInvoice) => formatCurrency(inv.totalAmount) 
      },
      { 
        key: "remaining", 
        header: "Remaining", 
        render: (inv: SupplierInvoice) => formatCurrency(Number(inv.totalAmount) - Number(inv.paidAmount)) 
      },
      {
        key: "status",
        header: "Status",
        render: (inv: SupplierInvoice) => (
          <Chip
            label={inv.status.toUpperCase()}
            size="small"
            color={inv.status === "paid" ? "success" : inv.status === "partial" ? "warning" : "error"}
          />
        )
      },
      { key: "date", header: "Date", render: (inv: SupplierInvoice) => new Date(inv.createdAt).toLocaleDateString() },
      { 
        key: "dueDate", 
        header: "Due Date", 
        render: (inv: SupplierInvoice) => inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "—" 
      },
      {
        key: "actions",
        header: "Actions",
        render: (inv: SupplierInvoice) => (
          <Stack direction="row" spacing={1}>
            <IconButton
              size="small"
              color="primary"
              onClick={() => {
                setSelectedInvoice(inv);
                setPayAmount(Number(inv.totalAmount) - Number(inv.paidAmount));
                setPayOpen(true);
              }}
              disabled={inv.status === "paid"}
            >
              <PaymentIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => {
                setEditing(inv);
                setForm({
                  supplierId: inv.supplierId,
                  invoiceNumber: inv.invoiceNumber,
                  totalAmount: Number(inv.totalAmount),
                  paidAmount: Number(inv.paidAmount),
                  dueDate: inv.dueDate ? new Date(inv.dueDate).toISOString().split('T')[0] : ""
                });
                setOpen(true);
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => setConfirmDelete(inv)}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Stack>
        )
      }
    ],
    [items]
  );

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5">Supplier Invoices Management</Typography>
        <Stack direction="row" spacing={1}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Supplier</InputLabel>
            <Select label="Supplier" value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
              <MenuItem value="">All Suppliers</MenuItem>
              {suppliers.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Status</InputLabel>
            <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <MenuItem value="">All</MenuItem>
              <MenuItem value="paid">Paid</MenuItem>
              <MenuItem value="partial">Partial</MenuItem>
              <MenuItem value="unpaid">Unpaid</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditing(null);
              setForm({ supplierId: "", invoiceNumber: "", totalAmount: 0, paidAmount: 0, dueDate: "" });
              setOpen(true);
            }}
          >
            Add Invoice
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
        onPageChange={setPage}
        onRowsPerPageChange={(v) => { setLimit(v); setPage(1); }}
      />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit Invoice" : "New Supplier Invoice"}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <FormControl fullWidth margin="dense">
              <InputLabel>Supplier</InputLabel>
              <Select
                label="Supplier"
                value={form.supplierId}
                onChange={(e) => setForm({ ...form, supplierId: e.target.value })}
                disabled={Boolean(editing)}
              >
                {suppliers.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField fullWidth label="Invoice Number" value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} margin="dense" />
            <TextField fullWidth label="Total Amount" type="number" value={form.totalAmount} onChange={(e) => setForm({ ...form, totalAmount: Number(e.target.value) })} margin="dense" />
            {!editing && (
              <TextField fullWidth label="Paid Amount (Initial)" type="number" value={form.paidAmount} onChange={(e) => setForm({ ...form, paidAmount: Number(e.target.value) })} margin="dense" />
            )}
            <TextField fullWidth label="Due Date" type="date" InputLabelProps={{ shrink: true }} value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} margin="dense" />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={async () => {
            try {
              const payload = { ...form };
              if (!payload.dueDate) delete (payload as any).dueDate;
              else (payload as any).dueDate = new Date(payload.dueDate).toISOString();
              delete (payload as any).status;
              if (editing) await apiClient.put(`/supplier-invoices/${editing.id}`, payload);
              else await apiClient.post("/supplier-invoices", payload);
              showToast({ severity: "success", message: "Invoice saved" });
              setOpen(false);
              load();
            } catch (err: any) {
              const msg =
                err?.response?.data?.message ||
                err?.message ||
                "Save failed";
              const detail = err?.response?.data?.details?.[0]?.message;
              showToast({ severity: "error", message: detail ? `${msg}: ${detail}` : msg });
            }
          }}>Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={payOpen} onClose={() => setPayOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Register Payment</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2">Invoice #{selectedInvoice?.invoiceNumber}</Typography>
            <Typography variant="body2">Total: {formatCurrency(selectedInvoice?.totalAmount || 0)}</Typography>
            <Typography variant="body2">Paid: {formatCurrency(selectedInvoice?.paidAmount || 0)}</Typography>
            <TextField
              fullWidth
              label="Amount to Pay"
              type="number"
              value={payAmount}
              onChange={(e) => setPayAmount(Number(e.target.value))}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPayOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={async () => {
            if (!selectedInvoice) return;
            try {
              await apiClient.post(`/supplier-invoices/${selectedInvoice.id}/pay`, { amount: payAmount });
              showToast({ severity: "success", message: "Payment registered" });
              setPayOpen(false);
              load();
            } catch (err: any) {
              const msg =
                err?.response?.data?.message ||
                err?.message ||
                "Payment failed";
              const detail = err?.response?.data?.details?.[0]?.message;
              showToast({ severity: "error", message: detail ? `${msg}: ${detail}` : msg });
            }
          }}>Pay</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Invoice"
        description="Are you sure you want to delete this invoice? Supplier debt will be adjusted."
        confirmText="Delete"
        loading={deleting}
        onClose={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          setDeleting(true);
          try {
            await apiClient.delete(`/supplier-invoices/${confirmDelete.id}`);
            showToast({ severity: "success", message: "Invoice deleted" });
            setConfirmDelete(null);
            load();
          } catch {
            showToast({ severity: "error", message: "Delete failed" });
          } finally {
            setDeleting(false);
          }
        }}
      />
    </Stack>
  );
};
