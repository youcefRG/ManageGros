import {
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar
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

const navItems = [
  { to: "/", label: "Dashboard", icon: <DashboardIcon /> },
  { to: "/products", label: "Products", icon: <Inventory2Icon /> },
  { to: "/clients", label: "Clients", icon: <PeopleIcon /> },
  { to: "/orders", label: "Orders", icon: <ReceiptLongIcon /> },
  { to: "/deliveries", label: "Deliveries", icon: <LocalShippingIcon /> },
  { to: "/invoices", label: "Invoices", icon: <DescriptionIcon /> },
  { to: "/payments", label: "Payments", icon: <PaymentsIcon /> },
  { to: "/expenses", label: "Expenses", icon: <MoneyOffIcon /> },
  { to: "/reports", label: "Reports", icon: <BarChartIcon /> },
  { to: "/settings", label: "Settings", icon: <SettingsIcon /> },
  { to: "/users", label: "Users", icon: <ManageAccountsIcon /> }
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
      <List sx={{ px: 1 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.to}
            component={NavLink}
            to={item.to}
            onClick={onMobileClose}
            sx={{
              borderRadius: 1,
              mb: 0.5,
              "&.active": {
                bgcolor: "action.selected"
              }
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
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

