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
import TimelineIcon from "@mui/icons-material/Timeline";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse, Paginated } from "../../api/types";
import type { Delivery, Order } from "../../api/models";
import { DataTable } from "../../components/DataTable";
import { FormModal } from "../../components/FormModal";
import { useToast } from "../../components/ToastProvider";

type DeliveryStatus = "assigned" | "picked_up" | "on_the_way" | "delivered" | "failed";

export const DeliveriesPage = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<Delivery[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [status, setStatus] = useState<DeliveryStatus | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [openAssign, setOpenAssign] = useState(false);
  const [assignForm, setAssignForm] = useState<{ order_id: string; worker_id: string; vehicle?: string }>({
    order_id: "",
    worker_id: "",
    vehicle: ""
  });
  const [assignOrders, setAssignOrders] = useState<Order[]>([]);
  const [assignWorkers, setAssignWorkers] = useState<Array<{ id: string; name: string; phone: string }>>([]);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [timeline, setTimeline] = useState<any>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (status) q.set("status", status);
      const res = await apiClient.get<ApiResponse<Paginated<Delivery>>>(`/deliveries?${q.toString()}`);
      setItems(res.data.data.items);
      setTotal(res.data.data.total);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Failed to load deliveries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, limit, status]);

  const loadAssignRefs = async () => {
    const [ordersRes, deliveriesRes, workersRes] = await Promise.all([
      apiClient.get<ApiResponse<Paginated<Order>>>("/orders?page=1&limit=100"),
      apiClient.get<ApiResponse<Paginated<any>>>("/deliveries?page=1&limit=500"),
      apiClient.get<ApiResponse<Paginated<any>>>("/users?page=1&limit=100&role=delivery_worker")
    ]);

    const deliveredOrderIds = new Set((deliveriesRes.data.data.items ?? []).map((d: any) => d.orderId));
    const eligibleOrders = (ordersRes.data.data.items ?? []).filter((o) => o.status !== "completed" && !deliveredOrderIds.has(o.id));

    setAssignOrders(eligibleOrders);
    setAssignWorkers(workersRes.data.data.items ?? []);
  };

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
          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              size="small"
              variant="outlined"
              onClick={async () => {
                try {
                  await apiClient.post(`/deliveries/start/${d.id}`);
                  showToast({ severity: "success", message: "Delivery started" });
                  await load();
                } catch (err: any) {
                  showToast({ severity: "error", message: err?.response?.data?.message ?? "Start failed" });
                }
              }}
              disabled={d.deliveryStatus === "delivered" || d.deliveryStatus === "failed"}
            >
              Start
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={async () => {
                try {
                  await apiClient.post(`/deliveries/complete/${d.id}`);
                  showToast({ severity: "success", message: "Delivery completed" });
                  await load();
                } catch (err: any) {
                  showToast({ severity: "error", message: err?.response?.data?.message ?? "Complete failed" });
                }
              }}
              disabled={d.deliveryStatus === "delivered"}
            >
              Complete
            </Button>
            <Button
              size="small"
              variant="text"
              startIcon={<TimelineIcon />}
              onClick={async () => {
                setTimelineOpen(true);
                setTimelineLoading(true);
                try {
                  const res = await apiClient.get<ApiResponse<{ delivery: any }>>(`/deliveries/${d.id}`);
                  setTimeline(res.data.data.delivery);
                } catch (err: any) {
                  showToast({ severity: "error", message: err?.response?.data?.message ?? "Timeline unavailable" });
                  setTimeline(null);
                } finally {
                  setTimelineLoading(false);
                }
              }}
            >
              Timeline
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
              loadAssignRefs();
              setOpenAssign(true);
            }}
          >
            Assign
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
        emptyText="No deliveries found"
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
            <FormControl>
              <InputLabel>Order</InputLabel>
              <Select label="Order" value={assignForm.order_id} onChange={(e) => setAssignForm({ ...assignForm, order_id: e.target.value })}>
                {assignOrders.map((o) => (
                  <MenuItem key={o.id} value={o.id}>
                    {o.id} {o.client?.name ? `— ${o.client.name}` : ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl>
              <InputLabel>Worker</InputLabel>
              <Select label="Worker" value={assignForm.worker_id} onChange={(e) => setAssignForm({ ...assignForm, worker_id: e.target.value })}>
                {assignWorkers.map((w) => (
                  <MenuItem key={w.id} value={w.id}>
                    {w.name} ({w.phone})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Vehicle (optional)"
              value={assignForm.vehicle ?? ""}
              onChange={(e) => setAssignForm({ ...assignForm, vehicle: e.target.value })}
            />
            <TextField
              label="Order ID (manual)"
              value={assignForm.order_id}
              onChange={(e) => setAssignForm({ ...assignForm, order_id: e.target.value })}
              placeholder="Paste Order cuid if needed"
            />
            <TextField
              label="Worker ID (manual)"
              value={assignForm.worker_id}
              onChange={(e) => setAssignForm({ ...assignForm, worker_id: e.target.value })}
              placeholder="Paste User cuid if needed"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAssign(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!assignForm.order_id || !assignForm.worker_id}
            onClick={async () => {
              try {
                await apiClient.post("/deliveries/assign", {
                  order_id: assignForm.order_id,
                  worker_id: assignForm.worker_id,
                  vehicle: assignForm.vehicle || undefined
                });
                showToast({ severity: "success", message: "Delivery assigned" });
                setOpenAssign(false);
                await load();
              } catch (err: any) {
                showToast({ severity: "error", message: err?.response?.data?.message ?? "Assign failed" });
              }
            }}
          >
            Assign
          </Button>
        </DialogActions>
      </Dialog>

      <FormModal open={timelineOpen} title="Delivery timeline" onClose={() => setTimelineOpen(false)} maxWidth="md">
        <Box sx={{ pt: 1, pb: 2 }}>
          {timelineLoading ? <Alert severity="info">Loading...</Alert> : null}
          {timeline ? (
            <DataTable
              rows={timeline.events ?? []}
              columns={[
                { key: "time", header: "Time", render: (e: any) => new Date(e.createdAt).toLocaleString() },
                { key: "type", header: "Event", render: (e: any) => e.eventType },
                { key: "note", header: "Note", render: (e: any) => e.note ?? "—" },
                { key: "geo", header: "Location", render: (e: any) => (e.latitude != null ? `${e.latitude}, ${e.longitude}` : "—") }
              ]}
              page={1}
              rowsPerPage={50}
              total={(timeline.events ?? []).length}
              onPageChange={() => {}}
              onRowsPerPageChange={() => {}}
            />
          ) : null}
        </Box>
      </FormModal>
    </Stack>
  );
};

