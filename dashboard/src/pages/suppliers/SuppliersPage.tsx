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
  Divider,
  List,
  ListItem,
  ListItemText,
  Grid
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ReceiptIcon from "@mui/icons-material/Receipt";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse, Paginated } from "../../api/types";
import type { Supplier, SupplierInvoice } from "../../api/models";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { DataTable } from "../../components/DataTable";
import { useToast } from "../../components/ToastProvider";
import { formatCurrency } from "../../utils/formatCurrency";

type SupplierInput = {
  name: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  taxId: string;
  registryNumber: string;
  depositDate: string;
  balance: number;
};

export const SuppliersPage = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<Supplier[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Supplier | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<SupplierInput>({
    name: "",
    contactName: "",
    phone: "",
    email: "",
    address: "",
    taxId: "",
    registryNumber: "",
    depositDate: "",
    balance: 0
  });

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search) q.set("search", search);
      const res = await apiClient.get<ApiResponse<Paginated<Supplier>>>(`/suppliers?${q.toString()}`);
      setItems(res.data.data.items);
      setTotal(res.data.data.total);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Failed to load suppliers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, limit]);

  const columns = useMemo(
    () => [
      { key: "name", header: "Company Name", render: (s: Supplier) => s.name },
      { key: "contact", header: "Contact", render: (s: Supplier) => s.contactName || "—" },
      { key: "phone", header: "Phone", render: (s: Supplier) => s.phone || "—" },
      { 
        key: "balance", 
        header: "Balance/Debt", 
        render: (s: Supplier) => (
          <Typography color={Number(s.balance) > 0 ? "error" : "success.main"} sx={{ fontWeight: "bold" }}>
            {formatCurrency(s.balance)}
          </Typography>
        ) 
      },
      { 
        key: "products", 
        header: "Products", 
        render: (s: Supplier) => <Chip size="small" label={`${s._count?.products || 0} products`} /> 
      },
      {
        key: "actions",
        header: "Actions",
        render: (s: Supplier) => (
          <Stack direction="row" spacing={1}>
            <IconButton size="small" onClick={async () => {
              try {
                const res = await apiClient.get<ApiResponse<{ supplier: Supplier }>>(`/suppliers/${s.id}`);
                setSelectedSupplier(res.data.data.supplier);
                setDetailsOpen(true);
              } catch (err: any) {
                showToast({ severity: "error", message: "Failed to load details" });
              }
            }}>
              <VisibilityIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => {
                setEditing(s);
                setForm({
                  name: s.name,
                  contactName: s.contactName || "",
                  phone: s.phone || "",
                  email: s.email || "",
                  address: s.address || "",
                  taxId: s.taxId || "",
                  registryNumber: s.registryNumber || "",
                  depositDate: s.depositDate ? new Date(s.depositDate).toISOString().split('T')[0] : "",
                  balance: Number(s.balance) || 0
                });
                setOpen(true);
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => setConfirmDelete(s)}>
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
        <Typography variant="h5">Suppliers Management</Typography>
        <Stack direction="row" spacing={1}>
          <TextField
            size="small"
            placeholder="Search suppliers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button variant="outlined" onClick={() => { setPage(1); load(); }}>Search</Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditing(null);
              setForm({ name: "", contactName: "", phone: "", email: "", address: "", taxId: "", registryNumber: "", depositDate: "", balance: 0 });
              setOpen(true);
            }}
          >
            Add Supplier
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

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>{editing ? "Edit Supplier" : "Add Supplier"}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Company Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} margin="dense" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Contact Person" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} margin="dense" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} margin="dense" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} margin="dense" />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Address" multiline rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} margin="dense" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Tax ID (NIF)" value={form.taxId} onChange={(e) => setForm({ ...form, taxId: e.target.value })} margin="dense" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Registry Number (RC)" value={form.registryNumber} onChange={(e) => setForm({ ...form, registryNumber: e.target.value })} margin="dense" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Deposit Date" type="date" InputLabelProps={{ shrink: true }} value={form.depositDate} onChange={(e) => setForm({ ...form, depositDate: e.target.value })} margin="dense" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Initial Balance/Debt" type="number" value={form.balance} onChange={(e) => setForm({ ...form, balance: Number(e.target.value) })} margin="dense" />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={async () => {
            try {
              const payload = { ...form };
              if (payload.depositDate) payload.depositDate = new Date(payload.depositDate).toISOString();
              if (editing) await apiClient.put(`/suppliers/${editing.id}`, payload);
              else await apiClient.post("/suppliers", payload);
              showToast({ severity: "success", message: "Supplier saved" });
              setOpen(false);
              load();
            } catch (err: any) {
              showToast({ severity: "error", message: "Save failed" });
            }
          }}>Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Supplier Details: {selectedSupplier?.name}</DialogTitle>
        <DialogContent dividers>
          {selectedSupplier && (
            <Stack spacing={3}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Typography variant="subtitle2" color="text.secondary">Registry Number (RC)</Typography>
                  <Typography variant="body1">{selectedSupplier.registryNumber || "—"}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="subtitle2" color="text.secondary">Tax ID (NIF)</Typography>
                  <Typography variant="body1">{selectedSupplier.taxId || "—"}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="subtitle2" color="text.secondary">Deposit Date</Typography>
                  <Typography variant="body1">{selectedSupplier.depositDate ? new Date(selectedSupplier.depositDate).toLocaleDateString() : "—"}</Typography>
                </Grid>
              </Grid>
              
              <Divider />
              
              <Box>
                <Typography variant="h6" gutterBottom startIcon={<ReceiptIcon />}>Invoices</Typography>
                <List dense>
                  {selectedSupplier.supplierInvoices?.map((inv: SupplierInvoice) => (
                    <ListItem key={inv.id} divider>
                      <ListItemText 
                        primary={`Inv #${inv.invoiceNumber}`} 
                        secondary={`Date: ${new Date(inv.createdAt).toLocaleDateString()} | Due: ${inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : 'N/A'}`} 
                      />
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Typography variant="body2" fontWeight="bold">{formatCurrency(inv.totalAmount)}</Typography>
                        <Chip size="small" label={inv.status.toUpperCase()} color={inv.status === 'paid' ? 'success' : 'warning'} />
                      </Stack>
                    </ListItem>
                  ))}
                  {(!selectedSupplier.supplierInvoices || selectedSupplier.supplierInvoices.length === 0) && (
                    <Typography variant="body2" color="text.secondary">No invoices found.</Typography>
                  )}
                </List>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Supplier"
        description={`Are you sure you want to delete "${confirmDelete?.name}"? All related data will be lost.`}
        confirmText="Delete"
        loading={deleting}
        onClose={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          setDeleting(true);
          try {
            await apiClient.delete(`/suppliers/${confirmDelete.id}`);
            showToast({ severity: "success", message: "Supplier deleted" });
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
