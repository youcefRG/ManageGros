import { Paper, Stack, Typography } from "@mui/material";
import type { ReactNode } from "react";

type Props = {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  height?: number;
};

export const ChartCard = ({ title, subtitle, right, children, height }: Props) => {
  return (
    <Paper variant="outlined" sx={{ p: 2, height: height ?? "auto" }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2} sx={{ mb: 2 }}>
        <div>
          <Typography variant="subtitle1">{title}</Typography>
          {subtitle ? (
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          ) : null}
        </div>
        {right ? <div>{right}</div> : null}
      </Stack>
      {children}
    </Paper>
  );
};

