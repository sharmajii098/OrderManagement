import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, Button, CircularProgress, Alert, Tooltip,
} from "@mui/material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getOrders, updateOrderStatus } from "../../services/orderService";
import { useAppSelector } from "../../store/hooks";
import { ROLE_QUEUE_STATUS, getNextStatus } from "../../config/workflow";
import PlatformChip from "../../components/common/PlatformChip";
import type { Order, OrderStatus } from "../../types/order";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const STATUS_COLORS: Record<OrderStatus, "default" | "info" | "warning" | "success" | "error" | "primary" | "secondary"> = {
  CREATED: "info", MANUFACTURED: "secondary", ASSEMBLED: "warning",
  PACKED: "warning", SHIPPED: "primary", DELIVERED: "success", CONFIRMED: "success",
};

const QueuePage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const role = useAppSelector((state) => state.auth.role) ?? "";

  const { data: orders = [], isLoading, isError } = useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: getOrders,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, toStatus }: { id: number; toStatus: OrderStatus }) =>
      updateOrderStatus(id, { status: toStatus }, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order status updated");
    },
    onError: () => toast.error("Failed to update — check your role permissions"),
  });

  const queueStatuses = ROLE_QUEUE_STATUS[role] ?? [];
  const myOrders = orders.filter((o) => queueStatuses.includes(o.status));

  if (isLoading) return <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}><CircularProgress /></Box>;
  if (isError) return <Alert severity="error">Failed to load orders.</Alert>;

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
        <Typography variant="h5">My Queue</Typography>
        <Chip label={`${myOrders.length} orders pending`} color={myOrders.length > 0 ? "warning" : "success"} />
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Orders assigned to your role (<strong>{role}</strong>) that need action
      </Typography>

      {myOrders.length === 0 ? (
        <Alert severity="success">No pending orders in your queue — all caught up! 🎉</Alert>
      ) : (
        <TableContainer component={Paper} elevation={2}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "primary.main" }}>
                {["Order ID", "Customer", "Platform", "Amount", "Current Status", "Action"].map((h) => (
                  <TableCell key={h} sx={{ color: "white", fontWeight: 600 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {myOrders.map((order) => {
                const transition = getNextStatus(role, order.status);
                return (
                  <TableRow key={order.id} hover>
                    <TableCell
                      sx={{ cursor: "pointer", color: "primary.main", fontWeight: 600 }}
                      onClick={() => navigate(`/orders/${order.id}`)}
                    >
                      {order.externalOrderId}
                    </TableCell>
                    <TableCell>{order.customerName}</TableCell>
                    <TableCell><PlatformChip source={order.source} /></TableCell>
                    <TableCell>${order.totalAmount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Chip label={order.status} color={STATUS_COLORS[order.status]} size="small" />
                    </TableCell>
                    <TableCell>
                      {transition ? (
                        <Tooltip title={`Move to ${transition.to}`}>
                          <Button
                            variant="contained"
                            size="small"
                            disabled={updateMutation.isPending}
                            onClick={() => updateMutation.mutate({ id: order.id, toStatus: transition.to })}
                          >
                            {transition.label}
                          </Button>
                        </Tooltip>
                      ) : (
                        <Chip label="No action" size="small" variant="outlined" />
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default QueuePage;
