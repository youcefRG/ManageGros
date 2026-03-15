import { Card, CardContent, Stack, Typography } from "@mui/material";
import type { ReactNode } from "react";

type Props = {
  title: string;
  value: string;
  icon?: ReactNode;
  subtitle?: string;
};

export const StatsCard = ({ title, value, icon, subtitle }: Props) => {
  return (
    <Card variant="outlined">
      <CardContent>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
          <div>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
            <Typography variant="h5" sx={{ mt: 0.5 }}>
              {value}
            </Typography>
            {subtitle ? (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            ) : null}
          </div>
          {icon ? <div>{icon}</div> : null}
        </Stack>
      </CardContent>
    </Card>
  );
};

