import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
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
import type { Client } from "../../api/models";
import { DataTable } from "../../components/DataTable";
import { formatCurrency } from "../../utils/formatCurrency";

type ClientInput = {
  name: string;
  phone: string;
  address: string;
  creditBalance?: number;
};

export const ClientsPage = () => {
  const [items, setItems] = useState<Client[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [form, setForm] = useState<ClientInput>({ name: "", phone: "", address: "", creditBalance: 0 });

  const load = async () => {
    const q = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) q.set("search", search);
    const res = await apiClient.get<ApiResponse<Paginated<Client>>>(`/clients?${q.toString()}`);
    setItems(res.data.data.items);
    setTotal(res.data.data.total);
  };

  useEffect(() => {
    load();
  }, [page, limit]);

  const columns = useMemo(
    () => [
      { key: "name", header: "Name", render: (c: Client) => c.name },
      { key: "phone", header: "Phone", render: (c: Client) => c.phone },
      { key: "address", header: "Address", render: (c: Client) => c.address },
      { key: "credit", header: "Credit Balance", render: (c: Client) => formatCurrency(c.creditBalance) },
      {
        key: "actions",
        header: "Actions",
        render: (c: Client) => (
          <Stack direction="row" spacing={1}>
            <IconButton
              size="small"
              onClick={() => {
                setEditing(c);
                setForm({
                  name: c.name,
                  phone: c.phone,
                  address: c.address,
                  creditBalance: Number(c.creditBalance) || 0
                });
                setOpen(true);
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              color="error"
              onClick={async () => {
                await apiClient.delete(`/clients/${c.id}`);
                await load();
              }}
            >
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
        <Typography variant="h5">Clients</Typography>
        <Stack direction="row" spacing={1}>
          <TextField size="small" placeholder="Search clients..." value={search} onChange={(e) => setSearch(e.target.value)} />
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
              setForm({ name: "", phone: "", address: "", creditBalance: 0 });
              setOpen(true);
            }}
          >
            Add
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

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit client" : "Add client"}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1, display: "grid", gap: 2 }}>
            <TextField label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <TextField label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={async () => {
              if (editing) await apiClient.put(`/clients/${editing.id}`, form);
              else await apiClient.post("/clients", form);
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

