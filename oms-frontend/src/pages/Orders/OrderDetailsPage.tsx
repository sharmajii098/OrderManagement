import {
  Box, Typography, Paper, Chip, Button, MenuItem, Select,
  FormControl, InputLabel, CircularProgress, Alert, Grid, Divider,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { getOrderById, updateOrderStatus } from "../../services/orderService";
import { useAppSelector } from "../../store/hooks";
import type { OrderStatus } from "../../types/order";
import { toast } from "react-toastify";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ReceiptIcon from "@mui/icons-material/Receipt";
import PlatformChip from "../../components/common/PlatformChip";
import { ROLE_TRANSITIONS } from "../../config/workflow";

const STATUS_COLORS: Record<OrderStatus, "default" | "info" | "warning" | "success" | "error" | "primary" | "secondary"> = {
  CREATED: "info", MANUFACTURED: "secondary", ASSEMBLED: "warning",
  PACKED: "warning", SHIPPED: "primary", DELIVERED: "success", CONFIRMED: "success",
};

const OrderDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const role = useAppSelector((state) => state.auth.role) ?? "ADMIN";
  const [newStatus, setNewStatus] = useState<OrderStatus | "">("");

  const allowedTransitions = ROLE_TRANSITIONS[role] ?? [];
  const myAllowedNextStatuses = allowedTransitions
    .filter((t) => order?.status && t.from === order.status)
    .map((t) => t.to);

  const { data: order, isLoading, isError } = useQuery({
    queryKey: ["order", id],
    queryFn: () => getOrderById(Number(id)),
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: () => updateOrderStatus(Number(id), { status: newStatus as OrderStatus }, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", id] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Status updated");
      setNewStatus("");
    },
    onError: () => toast.error("Failed to update status"),
  });

  if (isLoading) return <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}><CircularProgress /></Box>;
  if (isError || !order) return <Alert severity="error">Order not found.</Alert>;

  return (
    <Box>
      <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/orders")}>
          Back to Orders
        </Button>
        <Button variant="outlined" startIcon={<ReceiptIcon />} onClick={() => navigate(`/orders/${id}/invoice`)}>
          View Invoice
        </Button>
      </Box>

      <Typography variant="h5" sx={{ mb: 3 }}>Order Details</Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2}>
          {[
            { label: "Order ID", value: order.externalOrderId },
            { label: "Customer", value: order.customerName },
            { label: "Total Amount", value: `$${order.totalAmount.toLocaleString()}` },
            { label: "Created At", value: order.createdAt },
            { label: "Updated At", value: order.updatedAt },
          ].map(({ label, value }) => (
            <Grid key={label} size={{ xs: 12, sm: 6 }}>
              <Typography variant="caption" color="text.secondary">{label}</Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>{value}</Typography>
            </Grid>
          ))}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary">Platform</Typography>
            <Box sx={{ mt: 0.5 }}><PlatformChip source={order.source} size="medium" /></Box>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Typography variant="caption" color="text.secondary">Status</Typography>
            <Box sx={{ mt: 0.5 }}>
              <Chip label={order.status} color={STATUS_COLORS[order.status]} />
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Typography variant="h6" sx={{ mb: 2 }}>Update Status</Typography>
        {myAllowedNextStatuses.length === 0 ? (
          <Alert severity="info">No status updates available for your role at this stage.</Alert>
        ) : (
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>New Status</InputLabel>
              <Select
                value={newStatus}
                label="New Status"
                onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
              >
                {myAllowedNextStatuses.map((s) => (
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              variant="contained"
              disabled={!newStatus || updateMutation.isPending}
              onClick={() => updateMutation.mutate()}
              startIcon={updateMutation.isPending ? <CircularProgress size={16} /> : undefined}
            >
              Update
            </Button>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default OrderDetailsPage;
