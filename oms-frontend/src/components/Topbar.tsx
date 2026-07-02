import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";

import { useNavigate } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "../store";
import { logout } from "../store/slices/authSlice";

const drawerWidth = 240;

export default function Topbar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const username = useAppSelector(
    (state) => state.auth.username
  );

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        width: `calc(100% - ${drawerWidth}px)`,
        ml: `${drawerWidth}px`,
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar>
        <Typography
          variant="h6"
          component="div"
          noWrap
          sx={{
            fontWeight: 600,
          }}
        >
          Order Management System
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        <Typography
          variant="body2"
          noWrap
          sx={{
            mr: 3,
            fontWeight: 500,
          }}
        >
          {username || "User"}
        </Typography>

        <Button
          color="inherit"
          onClick={handleLogout}
        >
          Logout
        </Button>
      </Toolbar>
    </AppBar>
  );
}