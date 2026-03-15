import { Alert, Box, Button, Container, Paper, Stack, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export const LoginPage = () => {
  const { signIn, status, error, token } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (token) navigate("/", { replace: true });
  }, [navigate, token]);

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", bgcolor: "background.default" }}>
      <Container maxWidth="sm">
        <Paper variant="outlined" sx={{ p: 4 }}>
          <Stack spacing={2}>
            <Typography variant="h5">Admin Login</Typography>
            <Typography variant="body2" color="text.secondary">
              Sign in to manage products, orders, deliveries, and reports.
            </Typography>
            {error ? <Alert severity="error">{error}</Alert> : null}
            <TextField
              label="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="username"
              fullWidth
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              fullWidth
            />
            <Button
              variant="contained"
              disabled={status === "loading"}
              onClick={async () => {
                const result = await signIn(phone, password);
                if (result.meta.requestStatus === "fulfilled") navigate("/", { replace: true });
              }}
            >
              {status === "loading" ? "Signing in..." : "Sign in"}
            </Button>
            <Button variant="text" onClick={() => navigate("/signup")}>
              Create account
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};

