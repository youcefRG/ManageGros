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
  Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse, Paginated } from "../../api/types";
import type { Product, Supplier } from "../../api/models";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { DataTable } from "../../components/DataTable";
import { useToast } from "../../components/ToastProvider";
import { formatCurrency } from "../../utils/formatCurrency";

type ProductInput = {
  name: string;
  category: string;
  barcode: string;
  supplierId: string;
  purchasePrice: number;
  salePrice: number;
  stockQuantity: number;
};

export const ProductsPage = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductInput>({
    name: "",
    category: "",
    barcode: "",
    supplierId: "",
    purchasePrice: 0,
    salePrice: 0,
    stockQuantity: 0
  });

  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search) q.set("search", search);
      const res = await apiClient.get<ApiResponse<Paginated<Product>>>(`/products?${q.toString()}`);
      setItems(res.data.data.items);
      setTotal(res.data.data.total);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const loadSuppliers = async () => {
    try {
      const res = await apiClient.get<ApiResponse<Paginated<Supplier>>>("/suppliers?limit=200");
      setSuppliers(res.data.data.items);
    } catch {
      setSuppliers([]);
    }
  };

  useEffect(() => {
    load();
    loadSuppliers();
  }, [page, limit]);

  const save = async () => {
    try {
      const payload: any = {
        name: form.name,
        category: form.category,
        purchasePrice: form.purchasePrice,
        salePrice: form.salePrice,
        stockQuantity: form.stockQuantity
      };
      if (form.barcode) payload.barcode = form.barcode;
      if (form.supplierId) payload.supplierId = form.supplierId;

      if (editing) {
        await apiClient.put(`/products/${editing.id}`, payload);
        showToast({ severity: "success", message: "Product updated" });
      } else {
        await apiClient.post("/products", payload);
        showToast({ severity: "success", message: "Product created" });
      }

      setOpen(false);
      setEditing(null);
      await load();
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Save failed";
      const detail = err?.response?.data?.details?.[0]?.message;
      showToast({ severity: "error", message: detail ? `${msg}: ${detail}` : msg });
    }
  };

  const remove = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await apiClient.delete(`/products/${confirmDelete.id}`);
      showToast({ severity: "success", message: "Product deleted" });
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Delete failed";
      showToast({ severity: "error", message: msg });
    } finally {
      setDeleting(false);
    }
  };


  const columns = useMemo(
    () => [
      {
        key: "id",
        header: "Product ID",
        render: (p: Product) => (
          <Typography variant="caption" sx={{ fontFamily: "monospace" }}>
            {p.id}
          </Typography>
        )
      },
      {
        key: "name",
        header: "Name",
        render: (p: Product) => (
          <Stack direction="row" spacing={1} alignItems="center">
            <span>{p.name}</span>
            {p.stockQuantity <= 10 ? <Chip size="small" color="warning" label="Low stock" /> : null}
          </Stack>
        )
      },
      { key: "category", header: "Category", render: (p: Product) => p.category },
      { key: "supplier", header: "Supplier", render: (p: Product) => p.supplier?.name || p.supplierId || "—" },
      { key: "barcode", header: "Barcode", render: (p: Product) => (p as any).barcode || "—" },
      { key: "purchase", header: "Purchase Price", render: (p: Product) => formatCurrency(p.purchasePrice) },
      { key: "sale", header: "Sale Price", render: (p: Product) => formatCurrency(p.salePrice) },
      { key: "stock", header: "Stock", render: (p: Product) => p.stockQuantity },
      {
        key: "actions",
        header: "Actions",
        render: (p: Product) => (
          <Stack direction="row" spacing={1}>
            <IconButton
              size="small"
              onClick={() => {
                setEditing(p);
                setForm({
                  name: p.name,
                  category: p.category,
                  barcode: (p as any).barcode || "",
                  supplierId: p.supplierId || "",
                  purchasePrice: Number(p.purchasePrice),
                  salePrice: Number(p.salePrice),
                  stockQuantity: p.stockQuantity
                });
                setOpen(true);
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => setConfirmDelete(p)}>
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
        <Typography variant="h5">Products</Typography>
        <Stack direction="row" spacing={1}>
          <TextField
            size="small"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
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
              setForm({
                name: "",
                category: "",
                barcode: "",
                supplierId: "",
                purchasePrice: 0,
                salePrice: 0,
                stockQuantity: 0
              });
              setOpen(true);
            }}
          >
            Add Product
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
        emptyText="No products found"
        onPageChange={setPage}
        onRowsPerPageChange={(v) => {
          setLimit(v);
          setPage(1);
        }}
      />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit product" : "Add product"}</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
            <TextField
              label="Name"
              fullWidth
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <TextField
              label="Category"
              fullWidth
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <TextField
              label="Barcode"
              fullWidth
              value={form.barcode}
              onChange={(e) => setForm({ ...form, barcode: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>Supplier</InputLabel>
              <Select
                label="Supplier"
                value={form.supplierId}
                onChange={(e) => setForm({ ...form, supplierId: e.target.value })}
              >
                <MenuItem value="">None</MenuItem>
                {suppliers.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Purchase Price"
              type="number"
              fullWidth
              value={form.purchasePrice}
              onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })}
            />
            <TextField
              label="Sale Price"
              type="number"
              fullWidth
              value={form.salePrice}
              onChange={(e) => setForm({ ...form, salePrice: Number(e.target.value) })}
            />
            <TextField
              label="Stock Quantity"
              type="number"
              fullWidth
              value={form.stockQuantity}
              onChange={(e) => setForm({ ...form, stockQuantity: Number(e.target.value) })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={save}
            disabled={!form.name || !form.category || form.purchasePrice < 0 || form.salePrice < 0 || form.stockQuantity < 0}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete product"
        description="Delete this product?"
        confirmText="Delete"
        loading={deleting}
        onClose={() => setConfirmDelete(null)}
        onConfirm={remove}
      />
    </Stack>
  );
};

