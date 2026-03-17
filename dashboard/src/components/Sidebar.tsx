import {
  Box,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import PeopleIcon from "@mui/icons-material/People";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import DescriptionIcon from "@mui/icons-material/Description";
import PaymentsIcon from "@mui/icons-material/Payments";
import MoneyOffIcon from "@mui/icons-material/MoneyOff";
import BarChartIcon from "@mui/icons-material/BarChart";
import SettingsIcon from "@mui/icons-material/Settings";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import { NavLink } from "react-router-dom";

const drawerWidth = 260;

const sections = [
  {
    title: "General",
    items: [
      { to: "/", label: "Dashboard", icon: <DashboardIcon /> },
      { to: "/products", label: "Products (View)", icon: <Inventory2Icon /> },
      { to: "/orders", label: "Orders (View)", icon: <ReceiptLongIcon /> },
    ]
  },
  {
    title: "Finance Management",
    items: [
      { to: "/clients", label: "Clients", icon: <PeopleIcon /> },
      { to: "/invoices", label: "Client Invoices", icon: <DescriptionIcon /> },
      { to: "/supplier-invoices", label: "Supplier Invoices", icon: <ReceiptLongIcon /> },
      { to: "/payments", label: "Payments", icon: <PaymentsIcon /> },
      { to: "/expenses", label: "Expenses", icon: <MoneyOffIcon /> },
      { to: "/reports", label: "Reports", icon: <BarChartIcon /> },
    ]
  },
  {
    title: "System Management",
    items: [
      { to: "/users", label: "Workers", icon: <ManageAccountsIcon /> },
      { to: "/suppliers", label: "Suppliers", icon: <PeopleIcon /> },
      { to: "/settings", label: "Settings", icon: <SettingsIcon /> },
    ]
  }
];

type Props = {
  mobileOpen: boolean;
  onMobileClose: () => void;
};

export const Sidebar = ({ mobileOpen, onMobileClose }: Props) => {
  const content = (
    <>
      <Toolbar />
      <Divider />
      {sections.map((section, idx) => (
        <Box key={idx} sx={{ py: 1 }}>
          <Typography
            variant="caption"
            sx={{ px: 3, py: 1, display: "block", color: "text.secondary", fontWeight: "bold", textTransform: "uppercase" }}
          >
            {section.title}
          </Typography>
          <List sx={{ px: 1 }}>
            {section.items.map((item) => (
              <ListItemButton
                key={item.to}
                component={NavLink}
                to={item.to}
                onClick={onMobileClose}
                sx={{
                  borderRadius: 1,
                  mb: 0.5,
                  "&.active": {
                    bgcolor: "action.selected",
                    color: "primary.main",
                    "& .MuiListItemIcon-root": { color: "primary.main" }
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} primaryTypographyProps={{ variant: "body2", fontWeight: 500 }} />
              </ListItemButton>
            ))}
          </List>
          {idx < sections.length - 1 && <Divider sx={{ my: 1 }} />}
        </Box>
      ))}
    </>
  );

  return (
    <>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth }
        }}
      >
        {content}
      </Drawer>
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth }
        }}
      >
        {content}
      </Drawer>
    </>
  );
};

export const sidebarWidth = drawerWidth;

