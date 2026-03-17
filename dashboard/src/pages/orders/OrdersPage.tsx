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
  Typography,
  Divider,
  List,
  ListItem,
  ListItemText
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse, Paginated } from "../../api/types";
import type { Order } from "../../api/models";
import { DataTable } from "../../components/DataTable";
import { useToast } from "../../components/ToastProvider";
import { formatCurrency } from "../../utils/formatCurrency";

export const OrdersPage = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(Page => 1);
  const [limit, setLimit] = useState(20);
  const [status, setStatus] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsOrder, setDetailsOrder] = useState<Order | null>(null);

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

  useEffect(() => {
    load();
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
        key: "details",
        header: "Details",
        render: (o: Order) => (
          <IconButton
            size="small"
            onClick={async () => {
              setDetailsOpen(true);
              setDetailsLoading(true);
              try {
                const res = await apiClient.get<ApiResponse<{ order: Order }>>(`/orders/${o.id}`);
                setDetailsOrder(res.data.data.order);
              } catch (err: any) {
                showToast({ severity: "error", message: err?.response?.data?.message ?? "Failed to load order" });
                setDetailsOrder(null);
              } finally {
                setDetailsLoading(false);
              }
            }}
          >
            <VisibilityIcon fontSize="small" />
          </IconButton>
        )
      }
    ],
    [items]
  );

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }} justifyContent="space-between">
        <Typography variant="h5">Orders (View Only)</Typography>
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
    </Stack>
  );
};

