import { Paper, Stack, Typography } from "@mui/material";

export const SettingsPage = () => {
  return (
    <Stack spacing={2}>
      <Typography variant="h5">Settings</Typography>
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Add organization settings, roles, and preferences here.
        </Typography>
      </Paper>
    </Stack>
  );
};

