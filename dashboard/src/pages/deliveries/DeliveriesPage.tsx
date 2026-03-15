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
import type { Delivery } from "../../api/models";
import { DataTable } from "../../components/DataTable";

type DeliveryStatus = "assigned" | "picked_up" | "on_the_way" | "delivered" | "failed";

export const DeliveriesPage = () => {
  const [items, setItems] = useState<Delivery[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [status, setStatus] = useState<DeliveryStatus | "">("");

  const [openAssign, setOpenAssign] = useState(false);
  const [assignForm, setAssignForm] = useState<{ order_id: string; worker_id: string; vehicle?: string }>({
    order_id: "",
    worker_id: "",
    vehicle: ""
  });

  const load = async () => {
    const q = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) q.set("status", status);
    const res = await apiClient.get<ApiResponse<Paginated<Delivery>>>(`/deliveries?${q.toString()}`);
    setItems(res.data.data.items);
    setTotal(res.data.data.total);
  };

  useEffect(() => {
    load();
  }, [page, limit, status]);

  const columns = useMemo(
    () => [
      { key: "order", header: "Order", render: (d: Delivery) => d.order?.id ?? d.orderId },
      { key: "worker", header: "Worker", render: (d: Delivery) => d.worker?.name ?? d.workerId },
      { key: "status", header: "Status", render: (d: Delivery) => d.deliveryStatus },
      { key: "start", header: "Start Time", render: (d: Delivery) => (d.startedAt ? new Date(d.startedAt).toLocaleString() : "—") },
      { key: "end", header: "End Time", render: (d: Delivery) => (d.completedAt ? new Date(d.completedAt).toLocaleString() : "—") },
      {
        key: "actions",
        header: "Actions",
        render: (d: Delivery) => (
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="outlined"
              onClick={async () => {
                await apiClient.post(`/deliveries/start/${d.id}`);
                await load();
              }}
              disabled={d.deliveryStatus === "delivered" || d.deliveryStatus === "failed"}
            >
              Start
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={async () => {
                await apiClient.post(`/deliveries/complete/${d.id}`);
                await load();
              }}
              disabled={d.deliveryStatus === "delivered"}
            >
              Complete
            </Button>
          </Stack>
        )
      }
    ],
    [items]
  );

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }} justifyContent="space-between">
        <Typography variant="h5">Deliveries</Typography>
        <Stack direction="row" spacing={1} alignItems="center">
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
              <MenuItem value="assigned">assigned</MenuItem>
              <MenuItem value="picked_up">picked_up</MenuItem>
              <MenuItem value="on_the_way">on_the_way</MenuItem>
              <MenuItem value="delivered">delivered</MenuItem>
              <MenuItem value="failed">failed</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setAssignForm({ order_id: "", worker_id: "", vehicle: "" });
              setOpenAssign(true);
            }}
          >
            Assign
          </Button>
        </Stack>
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

      <Dialog open={openAssign} onClose={() => setOpenAssign(false)} fullWidth maxWidth="sm">
        <DialogTitle>Assign delivery</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1, display: "grid", gap: 2 }}>
            <TextField
              label="Order ID"
              value={assignForm.order_id}
              onChange={(e) => setAssignForm({ ...assignForm, order_id: e.target.value })}
              placeholder="Order cuid"
            />
            <TextField
              label="Worker ID"
              value={assignForm.worker_id}
              onChange={(e) => setAssignForm({ ...assignForm, worker_id: e.target.value })}
              placeholder="User cuid (delivery_worker)"
            />
            <TextField
              label="Vehicle (optional)"
              value={assignForm.vehicle ?? ""}
              onChange={(e) => setAssignForm({ ...assignForm, vehicle: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAssign(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!assignForm.order_id || !assignForm.worker_id}
            onClick={async () => {
              await apiClient.post("/deliveries/assign", {
                order_id: assignForm.order_id,
                worker_id: assignForm.worker_id,
                vehicle: assignForm.vehicle || undefined
              });
              setOpenAssign(false);
              await load();
            }}
          >
            Assign
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

