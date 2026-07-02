import { useEffect, useState } from "react";
import {
  Alert, Box, Button, CircularProgress, Paper,
  TextField, Typography, Divider, Chip,
} from "@mui/material";
import InventoryIcon from "@mui/icons-material/Inventory";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store";
import { loginUser } from "../../store/slices/authSlice";

const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { loading, error, isAuthenticated } = useAppSelector((state) => state.auth);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (isAuthenticated) navigate("/dashboard", { replace: true });
  }, [isAuthenticated, navigate]);

  const handleLogin = () => {
    if (!username.trim() || !password.trim()) {
      setValidationError("Username and password are required.");
      return;
    }
    setValidationError("");
    dispatch(loginUser({ username, password }));
  };

  return (
    <Box sx={{ height: "100vh", display: "flex", bgcolor: "primary.main" }}>
      {/* Left branding panel */}
      <Box
        sx={{
          flex: 1,
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          color: "white",
          gap: 2,
          px: 6,
        }}
      >
        <InventoryIcon sx={{ fontSize: 72, opacity: 0.9 }} />
        <Typography variant="h3" sx={{ fontWeight: 700 }}>OMS</Typography>
        <Typography variant="h6" sx={{ opacity: 0.85, textAlign: "center" }}>
          Order Management System
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.7, textAlign: "center", maxWidth: 320, mt: 1 }}>
          Manage orders, track shipments, monitor inventory and get real-time insights — all in one place.
        </Typography>

        <Divider sx={{ width: "100%", bgcolor: "rgba(255,255,255,0.2)", my: 2 }} />

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", justifyContent: "center" }}>
          {["ADMIN", "MANUFACTURING", "ASSEMBLING", "PACKAGING", "SHIPPING"].map((r) => (
            <Chip key={r} label={r} size="small" sx={{ bgcolor: "rgba(255,255,255,0.15)", color: "white" }} />
          ))}
        </Box>
      </Box>

      {/* Right login form */}
      <Box
        sx={{
          width: { xs: "100%", md: 440 },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "background.default",
          borderRadius: { md: "24px 0 0 24px" },
        }}
      >
        <Paper elevation={0} sx={{ width: "100%", maxWidth: 380, p: 4, bgcolor: "transparent" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
            <InventoryIcon color="primary" />
            <Typography variant="h5" sx={{ fontWeight: 700 }} color="primary">OMS</Typography>
          </Box>
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
            Sign in to your account
          </Typography>

          {(validationError || error) && (
            <Alert severity="error" sx={{ mb: 2 }}>{validationError || error}</Alert>
          )}

          <TextField
            fullWidth label="Username" margin="normal" autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          />
          <TextField
            fullWidth label="Password" type="password" margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          />

          <Button
            fullWidth variant="contained" size="large" sx={{ mt: 3, py: 1.5 }}
            disabled={loading} onClick={handleLogin}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : "Sign In"}
          </Button>
        </Paper>
      </Box>
    </Box>
  );
};

export default LoginPage;
