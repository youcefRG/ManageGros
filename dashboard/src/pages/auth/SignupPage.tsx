import { Alert, Box, Button, Container, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse } from "../../api/types";

type Role = "admin" | "stock_manager" | "delivery_worker";

export const SignupPage = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("admin");
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [name, phone, password, role]);

  const onSubmit = async () => {
    setStatus("loading");
    setError(null);
    setSuccess(null);
    try {
      const res = await apiClient.post<ApiResponse<{ user: any }>>("/auth/register", { name, phone, password, role });
      if (!res.data.success) throw new Error(res.data.message || "Sign up failed");
      setSuccess("Account created. You can now sign in.");
      setTimeout(() => navigate("/login", { replace: true }), 500);
    } catch (err: any) {
      const message = err?.response?.data?.message ?? err?.message ?? "Sign up failed";
      setError(message);
    } finally {
      setStatus("idle");
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", bgcolor: "background.default" }}>
      <Container maxWidth="sm">
        <Paper variant="outlined" sx={{ p: 4 }}>
          <Stack spacing={2}>
            <Typography variant="h5">Create Account</Typography>
            <Typography variant="body2" color="text.secondary">
              First user can be created without login. After that, only admins can create new users.
            </Typography>
            {error ? <Alert severity="error">{error}</Alert> : null}
            {success ? <Alert severity="success">{success}</Alert> : null}
            <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} fullWidth />
            <TextField label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} fullWidth />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
            />
            <TextField select label="Role" value={role} onChange={(e) => setRole(e.target.value as Role)} fullWidth>
              <MenuItem value="admin">admin</MenuItem>
              <MenuItem value="stock_manager">stock_manager</MenuItem>
              <MenuItem value="delivery_worker">delivery_worker</MenuItem>
            </TextField>
            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button variant="text" onClick={() => navigate("/login")}>
                Back to login
              </Button>
              <Button
                variant="contained"
                disabled={status === "loading" || !name || !phone || !password}
                onClick={onSubmit}
              >
                {status === "loading" ? "Creating..." : "Create"}
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};

