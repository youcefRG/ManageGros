import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import type { ReactNode } from "react";

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl";
};

export const FormModal = ({ open, title, onClose, children, maxWidth }: Props) => {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth={maxWidth ?? "sm"}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>{children}</DialogContent>
    </Dialog>
  );
};

