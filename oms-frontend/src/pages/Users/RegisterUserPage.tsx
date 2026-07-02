import {
  Box, Typography, Paper, TextField, Button, MenuItem,
  Select, InputLabel, FormControl, CircularProgress, FormHelperText,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../../services/userService";
import type { RegisterRequest, Role } from "../../types/user";
import { toast } from "react-toastify";

const ROLES: Role[] = ["ADMIN", "MANUFACTURING", "ASSEMBLING", "PACKAGING", "SHIPPING"];

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["ADMIN", "MANUFACTURING", "ASSEMBLING", "PACKAGING", "SHIPPING"]),
});

const RegisterUserPage = () => {
  const navigate = useNavigate();

  const { register, handleSubmit, control, formState: { errors } } = useForm<RegisterRequest>({
    resolver: zodResolver(schema),
  });

  const mutation = useMutation({
    mutationFn: registerUser,
    onSuccess: () => {
      toast.success("User registered successfully");
      navigate("/users");
    },
    onError: () => toast.error("Failed to register user"),
  });

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3 }}>Register New User</Typography>
      <Paper sx={{ p: 3, maxWidth: 500 }}>
        <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
          <TextField
            fullWidth margin="normal" label="Full Name"
            {...register("name")}
            error={!!errors.name} helperText={errors.name?.message}
          />
          <TextField
            fullWidth margin="normal" label="Username"
            {...register("username")}
            error={!!errors.username} helperText={errors.username?.message}
          />
          <TextField
            fullWidth margin="normal" label="Password" type="password"
            {...register("password")}
            error={!!errors.password} helperText={errors.password?.message}
          />
          <FormControl fullWidth margin="normal" error={!!errors.role}>
            <InputLabel>Role</InputLabel>
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <Select {...field} label="Role">
                  {ROLES.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                </Select>
              )}
            />
            {errors.role && <FormHelperText>{errors.role.message}</FormHelperText>}
          </FormControl>

          <Box sx={{ display: "flex", gap: 2, mt: 3 }}>
            <Button
              type="submit" variant="contained" disabled={mutation.isPending}
              startIcon={mutation.isPending ? <CircularProgress size={16} /> : undefined}
            >
              {mutation.isPending ? "Registering..." : "Register"}
            </Button>
            <Button variant="outlined" onClick={() => navigate("/users")}>Cancel</Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default RegisterUserPage;
