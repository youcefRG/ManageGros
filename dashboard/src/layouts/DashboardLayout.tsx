import { Box, Toolbar } from "@mui/material";
import { Outlet } from "react-router-dom";
import { useState } from "react";
import { Navbar } from "../components/Navbar";
import { Sidebar, sidebarWidth } from "../components/Sidebar";

export const DashboardLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Navbar onOpenSidebar={() => setMobileOpen(true)} />
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: { md: `${sidebarWidth}px` } }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
};

