import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, IconButton, TextField, MenuItem,
  Select, InputLabel, FormControl, CircularProgress, Alert, Tooltip,
  TablePagination,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { getOrders, deleteOrder } from "../../services/orderService";
import type { Order, OrderStatus } from "../../types/order";
import { toast } from "react-toastify";
import { exportOrdersToCSV } from "../../utils/exportCSV";
import PlatformChip from "../../components/common/PlatformChip";

const STATUS_COLORS: Record<OrderStatus, "default" | "info" | "warning" | "success" | "error" | "primary" | "secondary"> = {
  CREATED: "info", MANUFACTURED: "secondary", ASSEMBLED: "warning",
  PACKED: "warning", SHIPPED: "primary", DELIVERED: "success", CONFIRMED: "success",
};

const ALL_STATUSES: OrderStatus[] = ["CREATED", "MANUFACTURED", "ASSEMBLED", "PACKED", "SHIPPED", "DELIVERED", "CONFIRMED"];

const OrderListPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "ALL">("ALL");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { data: orders = [], isLoading, isError } = useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: getOrders,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order deleted");
    },
    onError: () => toast.error("Failed to delete order"),
  });

  const filtered = orders.filter((o) => {
    const matchSearch =
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.externalOrderId.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "ALL" || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleChangePage = (_: unknown, newPage: number) => setPage(newPage);
  const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  if (isLoading) return <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}><CircularProgress /></Box>;
  if (isError) return <Alert severity="error">Failed to load orders.</Alert>;

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h5">Orders</Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="outlined" startIcon={<DownloadIcon />}
            onClick={() => exportOrdersToCSV(filtered)}
            disabled={filtered.length === 0}
          >
            Export CSV
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate("/orders/create")}>
            New Order
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
        <TextField
          size="small" placeholder="Search by customer or order ID"
          value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          sx={{ width: 300 }}
        />
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter} label="Status"
            onChange={(e) => { setStatusFilter(e.target.value as OrderStatus | "ALL"); setPage(0); }}
          >
            <MenuItem value="ALL">All</MenuItem>
            {ALL_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </Select>
        </FormControl>
      </Box>

      <Paper elevation={2}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "primary.main" }}>
                {["ID", "Order ID", "Customer", "Source", "Amount", "Status", "Date", "Actions"].map((h) => (
                  <TableCell key={h} sx={{ color: "white", fontWeight: 600 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {paginated.length === 0 ? (
                <TableRow><TableCell colSpan={8} align="center">No orders found</TableCell></TableRow>
              ) : (
                paginated.map((order) => (
                  <TableRow key={order.id} hover>
                    <TableCell>{order.id}</TableCell>
                    <TableCell>{order.externalOrderId}</TableCell>
                    <TableCell>{order.customerName}</TableCell>
                    <TableCell><PlatformChip source={order.source} /></TableCell>
                    <TableCell>${order.totalAmount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Chip label={order.status} color={STATUS_COLORS[order.status]} size="small" />
                    </TableCell>
                    <TableCell>{order.createdAt?.slice(0, 10)}</TableCell>
                    <TableCell>
                      <Tooltip title="View">
                        <IconButton size="small" onClick={() => navigate(`/orders/${order.id}`)}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => deleteMutation.mutate(order.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={filtered.length}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </Paper>
    </Box>
  );
};

export default OrderListPage;
