import { Box, Typography, Paper, Divider, Button, Chip, CircularProgress, Alert, Grid } from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import PrintIcon from "@mui/icons-material/Print";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { getOrderById } from "../../services/orderService";
import type { OrderStatus } from "../../types/order";

const STATUS_COLORS: Record<OrderStatus, "default" | "info" | "warning" | "success" | "error" | "primary" | "secondary"> = {
  CREATED: "info", MANUFACTURED: "secondary", ASSEMBLED: "warning",
  PACKED: "warning", SHIPPED: "primary", DELIVERED: "success", CONFIRMED: "success",
};

const InvoicePage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: order, isLoading, isError } = useQuery({
    queryKey: ["order", id],
    queryFn: () => getOrderById(Number(id)),
    enabled: !!id,
  });

  if (isLoading) return <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}><CircularProgress /></Box>;
  if (isError || !order) return <Alert severity="error">Order not found.</Alert>;

  return (
    <Box>
      {/* Actions — hidden on print */}
      <Box sx={{ display: "flex", gap: 2, mb: 3, displayPrint: "none" }} className="no-print">
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(`/orders/${order.id}`)}>
          Back
        </Button>
        <Button variant="contained" startIcon={<PrintIcon />} onClick={() => window.print()}>
          Print Invoice
        </Button>
      </Box>

      {/* Invoice */}
      <Paper sx={{ p: 5, maxWidth: 780, mx: "auto" }} id="invoice">
        {/* Header */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 4 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: "primary.main" }}>OMS</Typography>
            <Typography variant="body2" color="text.secondary">Order Management System</Typography>
          </Box>
          <Box sx={{ textAlign: "right" }}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>INVOICE</Typography>
            <Typography variant="body2" color="text.secondary">#{order.externalOrderId}</Typography>
            <Chip label={order.status} color={STATUS_COLORS[order.status]} size="small" sx={{ mt: 1 }} />
          </Box>
        </Box>

        <Divider sx={{ mb: 4 }} />

        {/* Bill To */}
        <Grid container spacing={4} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: "uppercase" }}>
              Bill To
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 600, mt: 1 }}>{order.customerName}</Typography>
            <Typography variant="body2" color="text.secondary">Source: {order.source}</Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }} sx={{ textAlign: { sm: "right" } }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: "uppercase" }}>
              Order Info
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>Order ID: <strong>{order.externalOrderId}</strong></Typography>
            <Typography variant="body2">Internal ID: <strong>#{order.id}</strong></Typography>
            <Typography variant="body2">Date: <strong>{order.createdAt?.slice(0, 10)}</strong></Typography>
          </Grid>
        </Grid>

        <Divider sx={{ mb: 3 }} />

        {/* Items table */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 2, bgcolor: "primary.main", color: "white", p: 1.5, borderRadius: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>Description</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>Qty</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, textAlign: "right" }}>Amount</Typography>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 2, p: 1.5, borderBottom: "1px solid", borderColor: "divider" }}>
            <Typography variant="body2">Order from {order.source}</Typography>
            <Typography variant="body2">1</Typography>
            <Typography variant="body2" sx={{ textAlign: "right" }}>${order.totalAmount.toLocaleString()}</Typography>
          </Box>
        </Box>

        {/* Totals */}
        <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 4 }}>
          <Box sx={{ minWidth: 240 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography variant="body2" color="text.secondary">Subtotal</Typography>
              <Typography variant="body2">${order.totalAmount.toLocaleString()}</Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography variant="body2" color="text.secondary">Tax (0%)</Typography>
              <Typography variant="body2">$0</Typography>
            </Box>
            <Divider sx={{ my: 1 }} />
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Total</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, color: "primary.main" }}>
                ${order.totalAmount.toLocaleString()}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Typography variant="caption" color="text.secondary" sx={{ textAlign: "center", display: "block" }}>
          Generated by Order Management System • {new Date().toLocaleDateString()}
        </Typography>
      </Paper>
    </Box>
  );
};

export default InvoicePage;
