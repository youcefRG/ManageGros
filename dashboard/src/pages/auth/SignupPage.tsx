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
  const role = "admin";
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [name, phone, password]);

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
      const data = err?.response?.data;
      let message = data?.message ?? err?.message ?? "Sign up failed";
      
      if (data?.data && Array.isArray(data.data)) {
        const details = data.data.map((d: any) => d.message).join(", ");
        message = `${message}: ${details}`;
      }
      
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
            <Typography variant="h5">Admin Registration</Typography>
            <Typography variant="body2" color="text.secondary">
              The first admin account can be created without login. Subsequent users (admins or workers) must be created from the dashboard's user management page.
            </Typography>
            {error ? <Alert severity="error">{error}</Alert> : null}
            {success ? <Alert severity="success">{success}</Alert> : null}
            <TextField
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              required
              helperText={name && name.length < 2 ? "Name must be at least 2 characters" : ""}
              error={Boolean(name && name.length < 2)}
            />
            <TextField
              label="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              fullWidth
              required
              helperText={phone && phone.length < 6 ? "Phone must be at least 6 characters" : ""}
              error={Boolean(phone && phone.length < 6)}
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              required
              helperText={password && password.length < 6 ? "Password must be at least 6 characters" : ""}
              error={Boolean(password && password.length < 6)}
            />
            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button variant="text" onClick={() => navigate("/login")}>
                Back to login
              </Button>
              <Button
                variant="contained"
                disabled={status === "loading" || !name || name.length < 2 || !phone || phone.length < 6 || !password || password.length < 6}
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

