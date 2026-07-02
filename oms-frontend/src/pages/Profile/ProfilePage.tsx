import { Box, Typography, Paper, Grid, Avatar, Chip, Divider } from "@mui/material";
import { useAppSelector } from "../../store/hooks";
import PersonIcon from "@mui/icons-material/Person";

const ProfilePage = () => {
  const { username, role } = useAppSelector((state) => state.auth);

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3 }}>My Profile</Typography>

      <Paper sx={{ p: 4, maxWidth: 600 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 3, mb: 3 }}>
          <Avatar sx={{ width: 80, height: 80, bgcolor: "primary.main", fontSize: 32 }}>
            <PersonIcon fontSize="large" />
          </Avatar>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>{username}</Typography>
            <Chip label={role} color="primary" size="small" sx={{ mt: 1 }} />
          </Box>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <Typography variant="caption" color="text.secondary">Username</Typography>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>{username}</Typography>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Typography variant="caption" color="text.secondary">Role</Typography>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>{role}</Typography>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Typography variant="caption" color="text.secondary">Account Type</Typography>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {role === "ADMIN" ? "Administrator" : "Standard User"}
            </Typography>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default ProfilePage;
