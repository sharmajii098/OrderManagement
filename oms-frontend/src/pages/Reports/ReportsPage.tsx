import {
  Box, Typography, Grid, Card, CardContent, Paper,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, CircularProgress, Alert, LinearProgress,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { getOrders } from "../../services/orderService";
import type { Order, OrderStatus } from "../../types/order";

const STATUS_COLORS: Record<OrderStatus, "default" | "info" | "warning" | "success" | "error" | "primary" | "secondary"> = {
  CREATED: "info", MANUFACTURED: "secondary", ASSEMBLED: "warning",
  PACKED: "warning", SHIPPED: "primary", DELIVERED: "success", CONFIRMED: "success",
};

const ALL_STATUSES: OrderStatus[] = ["CREATED", "MANUFACTURED", "ASSEMBLED", "PACKED", "SHIPPED", "DELIVERED", "CONFIRMED"];

const ReportsPage = () => {
  const { data: orders = [], isLoading, isError } = useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: getOrders,
  });

  if (isLoading) return <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}><CircularProgress /></Box>;
  if (isError) return <Alert severity="error">Failed to load report data.</Alert>;

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const avgOrder = orders.length ? totalRevenue / orders.length : 0;

  const statusCounts = ALL_STATUSES.map((s) => ({
    status: s,
    count: orders.filter((o) => o.status === s).length,
    revenue: orders.filter((o) => o.status === s).reduce((sum, o) => sum + o.totalAmount, 0),
  }));

  const sourceMap: Record<string, { count: number; revenue: number }> = {};
  orders.forEach((o) => {
    if (!sourceMap[o.source]) sourceMap[o.source] = { count: 0, revenue: 0 };
    sourceMap[o.source].count += 1;
    sourceMap[o.source].revenue += o.totalAmount;
  });
  const sources = Object.entries(sourceMap).sort((a, b) => b[1].revenue - a[1].revenue);

  const customerMap: Record<string, { count: number; revenue: number }> = {};
  orders.forEach((o) => {
    if (!customerMap[o.customerName]) customerMap[o.customerName] = { count: 0, revenue: 0 };
    customerMap[o.customerName].count += 1;
    customerMap[o.customerName].revenue += o.totalAmount;
  });
  const topCustomers = Object.entries(customerMap)
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, 10);

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3 }}>Reports</Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: "Total Orders", value: orders.length },
          { label: "Total Revenue", value: `$${totalRevenue.toLocaleString()}` },
          { label: "Avg Order Value", value: `$${avgOrder.toFixed(2)}` },
          { label: "Order Sources", value: sources.length },
        ].map(({ label, value }) => (
          <Grid key={label} size={{ xs: 12, sm: 6, md: 3 }}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>{value}</Typography>
                <Typography variant="body2" color="text.secondary">{label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2 }} elevation={2}>
            <Typography variant="h6" sx={{ mb: 2 }}>Order Status Breakdown</Typography>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "primary.main" }}>
                  {["Status", "Count", "Revenue", "Share"].map((h) => (
                    <TableCell key={h} sx={{ color: "white", fontWeight: 600 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {statusCounts.map(({ status, count, revenue }) => (
                  <TableRow key={status} hover>
                    <TableCell>
                      <Chip label={status} color={STATUS_COLORS[status]} size="small" />
                    </TableCell>
                    <TableCell>{count}</TableCell>
                    <TableCell>${revenue.toLocaleString()}</TableCell>
                    <TableCell sx={{ minWidth: 120 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={orders.length ? (count / orders.length) * 100 : 0}
                          sx={{ flexGrow: 1, height: 6, borderRadius: 3 }}
                        />
                        <Typography variant="caption">
                          {orders.length ? ((count / orders.length) * 100).toFixed(0) : 0}%
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2 }} elevation={2}>
            <Typography variant="h6" sx={{ mb: 2 }}>Orders by Source</Typography>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "primary.main" }}>
                  {["Source", "Orders", "Revenue"].map((h) => (
                    <TableCell key={h} sx={{ color: "white", fontWeight: 600 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {sources.length === 0 ? (
                  <TableRow><TableCell colSpan={3} align="center">No data</TableCell></TableRow>
                ) : sources.map(([source, { count, revenue }]) => (
                  <TableRow key={source} hover>
                    <TableCell sx={{ fontWeight: 500 }}>{source}</TableCell>
                    <TableCell>{count}</TableCell>
                    <TableCell>${revenue.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 2 }} elevation={2}>
            <Typography variant="h6" sx={{ mb: 2 }}>Top Customers</Typography>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "primary.main" }}>
                  {["#", "Customer", "Total Orders", "Total Revenue"].map((h) => (
                    <TableCell key={h} sx={{ color: "white", fontWeight: 600 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {topCustomers.length === 0 ? (
                  <TableRow><TableCell colSpan={4} align="center">No data</TableCell></TableRow>
                ) : topCustomers.map(([customer, { count, revenue }], i) => (
                  <TableRow key={customer} hover>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{customer}</TableCell>
                    <TableCell>{count}</TableCell>
                    <TableCell>${revenue.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ReportsPage;
