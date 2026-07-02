import { Box, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import ErrorOutlineIcon from "@mui/icons-material/ReportProblemOutlined";

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        bgcolor: "background.default",
      }}
    >
      <ErrorOutlineIcon sx={{ fontSize: 80, color: "text.disabled" }} />
      <Typography variant="h3" sx={{ fontWeight: 700, color: "text.primary" }}>404</Typography>
      <Typography variant="h6" color="text.secondary">Page not found</Typography>
      <Typography variant="body2" color="text.disabled">
        The page you're looking for doesn't exist or has been moved.
      </Typography>
      <Button variant="contained" onClick={() => navigate("/dashboard")} sx={{ mt: 2 }}>
        Back to Dashboard
      </Button>
    </Box>
  );
};

export default NotFoundPage;
