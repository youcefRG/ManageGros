import { Box, Button, Card, CardContent, Divider, Paper, Stack, Tab, Tabs, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { apiClient } from "../../api/apiClient";
import type { ApiResponse } from "../../api/types";
import { useToast } from "../../components/ToastProvider";
import { useAuth } from "../../hooks/useAuth";

type SettingsMap = Record<string, string>;

export const SettingsPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState(0);
  const [settings, setSettings] = useState<SettingsMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const isAdmin = user?.role === "admin";
  const canManage = isAdmin;

  useEffect(() => {
    setLoading(true);
    apiClient
      .get<ApiResponse<{ settings: SettingsMap }>>("/settings")
      .then((res) => setSettings(res.data?.data?.settings || {}))
      .catch((err) => {
        console.error(err);
        showToast({ severity: "error", message: "Failed to load settings." });
      })
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleChange = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiClient.put("/settings", settings);
      showToast({ severity: "success", message: "Settings saved successfully!" });
    } catch (err) {
      console.error(err);
      showToast({ severity: "error", message: "Failed to save settings." });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm("Are you sure you want to reset all settings to defaults?")) return;
    setSaving(true);
    try {
      const res = await apiClient.post<ApiResponse<{ settings: SettingsMap }>>("/settings/reset");
      setSettings(res.data.data.settings);
      showToast({ severity: "success", message: "Settings reset successfully!" });
    } catch (err) {
      console.error(err);
      showToast({ severity: "error", message: "Failed to reset settings." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Typography>Loading settings...</Typography>;

  return (
    <Stack spacing={2}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h5">Settings</Typography>
        <Button variant="contained" onClick={handleSave} disabled={saving || !canManage}>
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </Box>

      <Paper variant="outlined">
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: "divider", px: 2 }}>
          <Tab label="Organization" />
          <Tab label="System" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {tab === 0 && (
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3 }}>
              <Stack spacing={2}>
                <Typography variant="subtitle2">Organization Details</Typography>
                <TextField
                  label="Organization Name"
                  fullWidth
                  value={settings.org_name || ""}
                  onChange={(e) => handleChange("org_name", e.target.value)}
                />
                <TextField
                  label="Phone Number"
                  fullWidth
                  value={settings.org_phone || ""}
                  onChange={(e) => handleChange("org_phone", e.target.value)}
                />
                <TextField
                  label="Email Address"
                  fullWidth
                  value={settings.org_email || ""}
                  onChange={(e) => handleChange("org_email", e.target.value)}
                />
              </Stack>
              <Stack spacing={2}>
                <Typography variant="subtitle2">Address</Typography>
                <TextField
                  label="Full Address"
                  fullWidth
                  multiline
                  rows={4}
                  value={settings.org_address || ""}
                  onChange={(e) => handleChange("org_address", e.target.value)}
                />
                <TextField
                  label="Tax ID / Registration"
                  fullWidth
                  value={settings.org_tax_id || ""}
                  onChange={(e) => handleChange("org_tax_id", e.target.value)}
                />
              </Stack>
            </Box>
          )}

          {tab === 1 && (
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3 }}>
              <Stack spacing={2}>
                <Typography variant="subtitle2">Localization</Typography>
                <TextField
                  label="Currency Symbol"
                  placeholder="e.g. $, DA, €"
                  fullWidth
                  value={settings.system_currency || "DA"}
                  onChange={(e) => handleChange("system_currency", e.target.value)}
                />
                <TextField
                  label="Date Format"
                  placeholder="e.g. YYYY-MM-DD"
                  fullWidth
                  value={settings.system_date_format || "YYYY-MM-DD"}
                  onChange={(e) => handleChange("system_date_format", e.target.value)}
                />
              </Stack>
              <Stack spacing={2}>
                <Typography variant="subtitle2">Invoice Defaults</Typography>
                <TextField
                  label="Invoice Prefix"
                  placeholder="e.g. INV-"
                  fullWidth
                  value={settings.invoice_prefix || "INV-"}
                  onChange={(e) => handleChange("invoice_prefix", e.target.value)}
                />
                <TextField
                  label="Default Due Days"
                  type="number"
                  fullWidth
                  value={settings.invoice_due_days || "15"}
                  onChange={(e) => handleChange("invoice_due_days", e.target.value)}
                />
              </Stack>
            </Box>
          )}
        </Box>
      </Paper>

      <Card variant="outlined">
        <CardContent>
          <Typography variant="subtitle2" color="error" gutterBottom>
            Danger Zone
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="body2" sx={{ mb: 2 }}>
            These actions are irreversible. Please be careful.
          </Typography>
          <Button variant="outlined" color="error" onClick={handleReset} disabled={saving || !canManage}>
            Reset All Settings
          </Button>
        </CardContent>
      </Card>
    </Stack>
  );
};

