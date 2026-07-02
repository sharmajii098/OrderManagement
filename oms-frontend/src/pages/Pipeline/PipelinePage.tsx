import {
  Box, Typography, Paper, Chip, CircularProgress, Alert, Grid, Card,
  CardContent, Divider, Button,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { getOrders } from "../../services/orderService";
import PlatformChip from "../../components/common/PlatformChip";
import type { Order, OrderStatus } from "../../types/order";

const PIPELINE_STAGES: { status: OrderStatus; label: string; color: string; bg: string }[] = [
  { status: "CREATED",      label: "New Orders",    color: "#0288d1", bg: "#e1f5fe" },
  { status: "MANUFACTURED", label: "Manufacturing", color: "#7b1fa2", bg: "#f3e5f5" },
  { status: "ASSEMBLED",    label: "Assembling",    color: "#f57c00", bg: "#fff3e0" },
  { status: "PACKED",       label: "Packaging",     color: "#388e3c", bg: "#e8f5e9" },
  { status: "SHIPPED",      label: "Shipping",      color: "#1565c0", bg: "#e3f2fd" },
  { status: "DELIVERED",    label: "Delivered",     color: "#2e7d32", bg: "#e8f5e9" },
];

const OrderCard = ({ order }: { order: Order }) => {
  const navigate = useNavigate();
  return (
    <Card
      elevation={1}
      sx={{ mb: 1.5, cursor: "pointer", "&:hover": { elevation: 4, transform: "translateY(-1px)" }, transition: "all 0.15s" }}
      onClick={() => navigate(`/orders/${order.id}`)}
    >
      <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
        <Typography variant="caption" sx={{ fontWeight: 700, color: "primary.main" }}>
          {order.externalOrderId}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 500, mt: 0.5 }}>{order.customerName}</Typography>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 1 }}>
          <PlatformChip source={order.source} />
          <Typography variant="caption" sx={{ fontWeight: 600 }}>${order.totalAmount.toLocaleString()}</Typography>
        </Box>
        <Typography variant="caption" color="text.disabled" sx={{ display: "block", mt: 0.5 }}>
          {order.createdAt?.slice(0, 10)}
        </Typography>
      </CardContent>
    </Card>
  );
};

const PipelinePage = () => {
  const { data: orders = [], isLoading, isError } = useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: getOrders,
  });

  if (isLoading) return <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}><CircularProgress /></Box>;
  if (isError) return <Alert severity="error">Failed to load pipeline.</Alert>;

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 1 }}>Order Pipeline</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Visual overview of all orders across every production stage
      </Typography>

      <Grid container spacing={2} sx={{ flexWrap: "nowrap", overflowX: "auto", pb: 2 }}>
        {PIPELINE_STAGES.map(({ status, label, color, bg }) => {
          const stageOrders = orders.filter((o) => o.status === status);
          return (
            <Grid key={status} size={{ xs: 12 }} sx={{ minWidth: 220, maxWidth: 260, flexShrink: 0 }}>
              <Paper elevation={2} sx={{ bgcolor: bg, height: "100%" }}>
                {/* Column Header */}
                <Box sx={{ p: 1.5, borderBottom: `3px solid ${color}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color }}>{label}</Typography>
                  <Chip label={stageOrders.length} size="small" sx={{ bgcolor: color, color: "white", fontWeight: 700, height: 20, fontSize: 11 }} />
                </Box>

                {/* Cards */}
                <Box sx={{ p: 1.5, minHeight: 200, maxHeight: "calc(100vh - 280px)", overflowY: "auto" }}>
                  {stageOrders.length === 0 ? (
                    <Typography variant="caption" color="text.disabled" sx={{ display: "block", textAlign: "center", mt: 3 }}>
                      No orders
                    </Typography>
                  ) : (
                    stageOrders.map((order) => <OrderCard key={order.id} order={order} />)
                  )}
                </Box>

                <Divider />
                <Box sx={{ p: 1, textAlign: "center" }}>
                  <Typography variant="caption" color="text.secondary">
                    ${stageOrders.reduce((s, o) => s + o.totalAmount, 0).toLocaleString()} total
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

export default PipelinePage;
