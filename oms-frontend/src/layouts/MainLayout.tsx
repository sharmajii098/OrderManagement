import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import useWebSocket from "../hooks/useWebSocket";

const drawerWidth = 240;

const MainLayout = () => {
  useWebSocket();

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
      }}
    >
      <Topbar />

      <Sidebar />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: `calc(100% - ${drawerWidth}px)`,
          minWidth: 0,
          minHeight: "100vh",
          bgcolor: "background.default",
          p: 3,
        }}
      >
        {/* Space below fixed AppBar */}
        <Toolbar />

        <Outlet />
      </Box>
    </Box>
  );
};

export default MainLayout;