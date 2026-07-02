import { Box, Typography, Paper, TextField, Button, CircularProgress } from "@mui/material";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createOrder } from "../../services/orderService";
import type { CreateOrderRequest } from "../../types/order";
import { toast } from "react-toastify";

const schema = z.object({
  externalOrderId: z.string().min(1, "Order ID is required"),
  source: z.string().min(1, "Source is required"),
  customerName: z.string().min(1, "Customer name is required"),
  totalAmount: z.number().positive("Amount must be positive"),
});

const CreateOrderPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { register, handleSubmit, formState: { errors } } = useForm<CreateOrderRequest>({
    resolver: zodResolver(schema),
  });

  const mutation = useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order created successfully");
      navigate("/orders");
    },
    onError: () => toast.error("Failed to create order"),
  });

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3 }}>Create New Order</Typography>
      <Paper sx={{ p: 3, maxWidth: 600 }}>
        <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
          <TextField
            fullWidth margin="normal" label="External Order ID"
            {...register("externalOrderId")}
            error={!!errors.externalOrderId}
            helperText={errors.externalOrderId?.message}
          />
          <TextField
            fullWidth margin="normal" label="Source"
            {...register("source")}
            error={!!errors.source}
            helperText={errors.source?.message}
          />
          <TextField
            fullWidth margin="normal" label="Customer Name"
            {...register("customerName")}
            error={!!errors.customerName}
            helperText={errors.customerName?.message}
          />
          <TextField
            fullWidth margin="normal" label="Total Amount" type="number"
            {...register("totalAmount", { valueAsNumber: true })}
            error={!!errors.totalAmount}
            helperText={errors.totalAmount?.message}
          />
          <Box sx={{ display: "flex", gap: 2, mt: 3 }}>
            <Button
              type="submit" variant="contained" disabled={mutation.isPending}
              startIcon={mutation.isPending ? <CircularProgress size={16} /> : undefined}
            >
              {mutation.isPending ? "Creating..." : "Create Order"}
            </Button>
            <Button variant="outlined" onClick={() => navigate("/orders")}>Cancel</Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default CreateOrderPage;
