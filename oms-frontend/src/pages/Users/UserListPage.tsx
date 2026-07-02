import {
  Box, Typography, Button, Paper, TextField, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions,
  MenuItem, Select, InputLabel, FormControl, FormHelperText,
  CircularProgress, Divider, Alert, Grid, Card, CardContent,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { registerUser, getUserByUsername } from "../../services/userService";
import type { RegisterRequest, Role, User } from "../../types/user";
import { toast } from "react-toastify";

const ROLES: Role[] = ["ADMIN", "MANUFACTURING", "ASSEMBLING", "PACKAGING", "SHIPPING"];

const ROLE_COLORS: Record<string, "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning"> = {
  ADMIN: "error", MANUFACTURING: "primary", ASSEMBLING: "secondary",
  PACKAGING: "warning", SHIPPING: "info",
};

// Quick create presets for all roles
const QUICK_USERS: RegisterRequest[] = [
  { name: "Admin User",        username: "admin",         password: "admin123",  role: "ADMIN" },
  { name: "Manufacturing User",username: "manufacturing", password: "mfg123",    role: "MANUFACTURING" },
  { name: "Assembling User",   username: "assembling",    password: "asm123",    role: "ASSEMBLING" },
  { name: "Packaging User",    username: "packaging",     password: "pkg123",    role: "PACKAGING" },
  { name: "Shipping User",     username: "shipping",      password: "ship123",   role: "SHIPPING" },
];

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  username: z.string().min(3, "Min 3 characters"),
  password: z.string().min(6, "Min 6 characters"),
  role: z.enum(["ADMIN", "MANUFACTURING", "ASSEMBLING", "PACKAGING", "SHIPPING"]),
});

const UserListPage = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [registeredUsers, setRegisteredUsers] = useState<User[]>([]);
  const [searchUsername, setSearchUsername] = useState("");
  const [submittedUsername, setSubmittedUsername] = useState("");
  const [quickLoading, setQuickLoading] = useState<string | null>(null);

  // Check which default users already exist in backend
  const existenceQueries = QUICK_USERS.map((preset) => ({
    username: preset.username,
    query: useQuery<User>({
      queryKey: ["user-exists", preset.username],
      queryFn: () => getUserByUsername(preset.username),
      retry: false,
    }),
  }));

  const existingUsernames = new Set(
    existenceQueries.filter((q) => q.query.data).map((q) => q.username)
  );

  const isCreated = (username: string) =>
    existingUsernames.has(username) || registeredUsers.some((u) => u.username === username);

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<RegisterRequest>({
    resolver: zodResolver(schema),
  });

  const mutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (user) => {
      toast.success(`User "${user.username}" registered!`);
      setRegisteredUsers((prev) => [...prev.filter((u) => u.username !== user.username), user]);
      setDialogOpen(false);
      reset();
    },
    onError: () => toast.error("Failed to register — username may already exist"),
  });

  // Search user
  const { data: searchedUser, isLoading: searching, isError: notFound, isFetched } = useQuery<User>({
    queryKey: ["user", submittedUsername],
    queryFn: () => getUserByUsername(submittedUsername),
    enabled: !!submittedUsername,
    retry: false,
  });

  // Quick create all users at once
  const handleQuickCreate = async (preset: RegisterRequest) => {
    setQuickLoading(preset.username);
    try {
      const user = await registerUser(preset);
      setRegisteredUsers((prev) => [...prev.filter((u) => u.username !== user.username), user]);
      toast.success(`"${preset.username}" created!`);
    } catch {
      toast.error(`"${preset.username}" already exists or failed`);
    } finally {
      setQuickLoading(null);
    }
  };

  const handleQuickCreateAll = async () => {
    for (const preset of QUICK_USERS) {
      await handleQuickCreate(preset);
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h5">Users</Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" startIcon={<PersonAddIcon />} onClick={handleQuickCreateAll}>
            Create All Default Users
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Register User
          </Button>
        </Box>
      </Box>

      {/* Quick Create Cards */}
      <Typography variant="h6" sx={{ mb: 2 }}>Quick Create Default Users</Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {QUICK_USERS.map((preset) => {
          const created = isCreated(preset.username);
          return (
            <Grid key={preset.username} size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
              <Card elevation={2} sx={{ borderTop: `3px solid`, borderColor: created ? "success.main" : "primary.main" }}>
                <CardContent>
                  <Chip
                    label={preset.role}
                    color={ROLE_COLORS[preset.role] ?? "default"}
                    size="small"
                    sx={{ mb: 1 }}
                  />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{preset.name}</Typography>
                  <Typography variant="caption" color="text.secondary">@{preset.username}</Typography>
                  <Typography variant="caption" color="text.disabled" sx={{ display: "block" }}>
                    pwd: {preset.password}
                  </Typography>
                  <Button
                    fullWidth size="small" variant={created ? "outlined" : "contained"}
                    color={created ? "success" : "primary"}
                    sx={{ mt: 1.5 }}
                    disabled={created || quickLoading === preset.username}
                    startIcon={quickLoading === preset.username ? <CircularProgress size={14} /> : undefined}
                    onClick={() => handleQuickCreate(preset)}
                  >
                    {created ? "✓ Created" : "Create"}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Registered Users in this session */}
      {registeredUsers.length > 0 && (
        <>
          <Typography variant="h6" sx={{ mb: 2 }}>Registered This Session</Typography>
          <TableContainer component={Paper} elevation={2} sx={{ mb: 4 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "success.main" }}>
                  {["ID", "Name", "Username", "Role"].map((h) => (
                    <TableCell key={h} sx={{ color: "white", fontWeight: 600 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {registeredUsers.map((u) => (
                  <TableRow key={u.id} hover>
                    <TableCell>{u.id}</TableCell>
                    <TableCell>{u.name}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{u.username}</TableCell>
                    <TableCell>
                      <Chip label={u.role} color={ROLE_COLORS[u.role] ?? "default"} size="small" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}

      <Divider sx={{ mb: 3 }} />

      {/* Search existing user */}
      <Typography variant="h6" sx={{ mb: 2 }}>Search User</Typography>
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: "flex", gap: 2 }}>
          <TextField
            size="small" placeholder="Enter username to search"
            value={searchUsername}
            onChange={(e) => setSearchUsername(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && setSubmittedUsername(searchUsername.trim())}
            sx={{ width: 280 }}
          />
          <Button variant="contained" onClick={() => setSubmittedUsername(searchUsername.trim())}>Search</Button>
        </Box>
      </Paper>

      {submittedUsername && (
        <TableContainer component={Paper} elevation={2}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "primary.main" }}>
                {["ID", "Name", "Username", "Role"].map((h) => (
                  <TableCell key={h} sx={{ color: "white", fontWeight: 600 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {searching && <TableRow><TableCell colSpan={4} align="center">Searching...</TableCell></TableRow>}
              {notFound && <TableRow><TableCell colSpan={4} align="center"><Alert severity="warning">User not found</Alert></TableCell></TableRow>}
              {isFetched && searchedUser && (
                <TableRow hover>
                  <TableCell>{searchedUser.id}</TableCell>
                  <TableCell>{searchedUser.name}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{searchedUser.username}</TableCell>
                  <TableCell>
                    <Chip label={searchedUser.role} color={ROLE_COLORS[searchedUser.role] ?? "default"} size="small" />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Register User Dialog */}
      <Dialog open={dialogOpen} onClose={() => { setDialogOpen(false); reset(); }} maxWidth="sm" fullWidth>
        <DialogTitle>Register New User</DialogTitle>
        <DialogContent>
          <form id="register-form" onSubmit={handleSubmit((data) => mutation.mutate(data))}>
            <TextField fullWidth margin="normal" label="Full Name" {...register("name")} error={!!errors.name} helperText={errors.name?.message} />
            <TextField fullWidth margin="normal" label="Username" {...register("username")} error={!!errors.username} helperText={errors.username?.message} />
            <TextField fullWidth margin="normal" label="Password" type="password" {...register("password")} error={!!errors.password} helperText={errors.password?.message} />
            <FormControl fullWidth margin="normal" error={!!errors.role}>
              <InputLabel>Role</InputLabel>
              <Controller
                name="role" control={control}
                render={({ field }) => (
                  <Select {...field} label="Role">
                    {ROLES.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                  </Select>
                )}
              />
              {errors.role && <FormHelperText>{errors.role.message}</FormHelperText>}
            </FormControl>
          </form>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => { setDialogOpen(false); reset(); }}>Cancel</Button>
          <Button
            type="submit" form="register-form" variant="contained"
            disabled={mutation.isPending}
            startIcon={mutation.isPending ? <CircularProgress size={16} /> : undefined}
          >
            {mutation.isPending ? "Registering..." : "Register"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserListPage;
