import {
  Alert,
  Box,
  Button,
  Chip,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse, Paginated } from "../../api/types";
import type { Product } from "../../api/models";
import { DataTable } from "../../components/DataTable";
import { useToast } from "../../components/ToastProvider";
import { formatCurrency } from "../../utils/formatCurrency";

export const ProductsPage = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    load();
  }, [page, limit]);

  const columns = useMemo(
    () => [
      {
        key: "id",
        header: "Product ID",
        render: (p: Product) => <Typography variant="caption" sx={{ fontFamily: "monospace" }}>{p.id}</Typography>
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
      { key: "barcode", header: "Barcode", render: (p: Product) => (p as any).barcode || "—" },
      { key: "purchase", header: "Purchase Price", render: (p: Product) => formatCurrency(p.purchasePrice) },
      { key: "sale", header: "Sale Price", render: (p: Product) => formatCurrency(p.salePrice) },
      { key: "stock", header: "Stock", render: (p: Product) => p.stockQuantity }
    ],
    [limit, page, search]
  );

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }} justifyContent="space-between">
        <Typography variant="h5">Products (View Only)</Typography>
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
    </Stack>
  );
};

