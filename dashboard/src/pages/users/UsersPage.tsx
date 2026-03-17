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
import SearchIcon from "@mui/icons-material/Search";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse, Paginated } from "../../api/types";
import type { User } from "../../api/models";
import { DataTable } from "../../components/DataTable";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { useToast } from "../../components/ToastProvider";
import useDebounce from "../../hooks/useDebounce";
import { useAuth } from "../../hooks/useAuth";

export const UsersPage = () => {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = currentUser?.role === "admin";
  const canManage = isAdmin;

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", role: "delivery_worker", password: "" });

  const [confirmDelete, setConfirmDelete] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (debouncedSearch) q.set("search", debouncedSearch);
      const res = await apiClient.get<ApiResponse<Paginated<User>>>(`/users?${q.toString()}`);
      setItems(res.data?.data?.items || []);
      setTotal(res.data?.data?.total || 0);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, limit, debouncedSearch]);

  const handleSave = async () => {
    try {
      if (editingId) {
        const payload: any = { ...form };
        if (!payload.password) delete payload.password;
        await apiClient.put(`/users/${editingId}`, payload);
        showToast({ severity: "success", message: "User updated" });
      } else {
        await apiClient.post("/users", form);
        showToast({ severity: "success", message: "User created" });
      }
      setOpen(false);
      await load();
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Save failed";
      const detail = err?.response?.data?.details?.[0]?.message;
      showToast({ severity: "error", message: detail ? `${msg}: ${detail}` : msg });
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await apiClient.delete(`/users/${confirmDelete.id}`);
      showToast({ severity: "success", message: "User deleted" });
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      showToast({ severity: "error", message: err?.response?.data?.message ?? "Delete failed" });
    } finally {
      setDeleting(false);
    }
  };

  const columns = useMemo(
    () => [
      { key: "name", header: "Name", render: (u: User) => u.name },
      { key: "phone", header: "Phone", render: (u: User) => u.phone },
      { key: "role", header: "Role", render: (u: User) => u.role },
      { key: "date", header: "Created At", render: (u: User) => new Date(u.createdAt).toLocaleDateString() },
      {
        key: "actions",
        header: "Actions",
        render: (u: User) => (
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              disabled={!canManage}
              onClick={() => {
                setEditingId(u.id);
                setForm({ name: u.name, phone: u.phone, role: u.role, password: "" });
                setOpen(true);
              }}
            >
              Edit
            </Button>
            <Button
              size="small"
              color="error"
              disabled={!canManage}
              onClick={() => setConfirmDelete(u)}
            >
              Delete
            </Button>
          </Stack>
        )
      }
    ],
    [items, canManage]
  );

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5">User Management</Typography>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            size="small"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{ startAdornment: <SearchIcon fontSize="small" sx={{ mr: 1, color: "text.secondary" }} /> }}
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            disabled={!canManage}
            onClick={() => {
              setEditingId(null);
              setForm({ name: "", phone: "", role: "delivery_worker", password: "" });
              setOpen(true);
            }}
          >
            Add User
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
        onRowsPerPageChange={(v) => {
          setLimit(v);
          setPage(1);
        }}
      />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editingId ? "Edit user" : "Add user"}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1, display: "grid", gap: 2 }}>
            <TextField
              label="Name"
              fullWidth
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <TextField
              label="Phone"
              fullWidth
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                label="Role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as any })}
              >
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="stock_manager">Stock Manager</MenuItem>
                <MenuItem value="delivery_worker">Delivery Worker</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label={editingId ? "New Password (leave blank to keep)" : "Password"}
              fullWidth
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={!form.name || !form.phone || (!editingId && !form.password)}
          >
            Save
          </Button>
        </DialogActions>
       </Dialog>

       <ConfirmDialog
         open={Boolean(confirmDelete)}
         title="Delete user"
         description={confirmDelete ? `Delete "${confirmDelete.name}"? This will fail if the user has assigned orders or deliveries.` : ""}
         confirmText="Delete"
         loading={deleting}
         onClose={() => setConfirmDelete(null)}
         onConfirm={handleDelete}
       />
     </Stack>
  );
};
