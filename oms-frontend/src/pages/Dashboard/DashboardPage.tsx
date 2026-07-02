import type { ReactNode } from "react";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";

import {
  AttachMoney as AttachMoneyIcon,
  FormatListBulleted as FormatListBulletedIcon,
  LocalShipping as LocalShippingIcon,
  ShoppingCart as ShoppingCartIcon,
} from "@mui/icons-material";

import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";

import { getOrders } from "../../services/orderService";
import type { Order, OrderStatus } from "../../types/order";
import { getPlatformConfig } from "../../config/platforms";
import { ROLE_QUEUE_STATUS } from "../../config/workflow";
import { useAppSelector } from "../../store/hooks";
import PlatformChip from "../../components/common/PlatformChip";

const STATUS_COLORS: Record<
  OrderStatus,
  | "default"
  | "info"
  | "warning"
  | "success"
  | "error"
  | "primary"
  | "secondary"
> = {
  CREATED: "info",
  MANUFACTURED: "secondary",
  ASSEMBLED: "warning",
  PACKED: "warning",
  SHIPPED: "primary",
  DELIVERED: "success",
  CONFIRMED: "success",
};

const PIE_COLORS = [
  "#1976d2",
  "#7b1fa2",
  "#f57c00",
  "#388e3c",
  "#0097a7",
  "#c62828",
  "#455a64",
];

const ALL_STATUSES: OrderStatus[] = [
  "CREATED",
  "MANUFACTURED",
  "ASSEMBLED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CONFIRMED",
];

type StatCardProps = {
  label: string;
  value: string | number;
  icon: ReactNode;
  color: string;
  onClick?: () => void;
};

const StatCard = ({
  label,
  value,
  icon,
  color,
  onClick,
}: StatCardProps) => {
  return (
    <Card
      elevation={2}
      onClick={onClick}
      sx={{
        height: "100%",
        cursor: onClick ? "pointer" : "default",
        transition: "transform 0.15s ease, box-shadow 0.15s ease",

        "&:hover": onClick
          ? {
              transform: "translateY(-2px)",
              boxShadow: 4,
            }
          : {},
      }}
    >
      <CardContent
        sx={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 2,
          boxSizing: "border-box",
        }}
      >
        <Box
          sx={{
            width: 48,
            height: 48,
            bgcolor: color,
            color: "white",
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              lineHeight: 1.2,
              overflowWrap: "anywhere",
            }}
          >
            {value}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
          >
            {label}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

const DashboardPage = () => {
  const navigate = useNavigate();

  const role = useAppSelector(
    (state) => state.auth.role
  ) ?? "ADMIN";

  const {
    data: orders = [],
    isLoading,
    isError,
  } = useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: getOrders,
  });

  const totalRevenue = orders.reduce(
    (sum, order) => sum + order.totalAmount,
    0
  );

  const shipped = orders.filter(
    (order) =>
      order.status === "SHIPPED" ||
      order.status === "DELIVERED"
  ).length;

  const queueStatuses = ROLE_QUEUE_STATUS[role] ?? [];

  const myQueueCount = orders.filter((order) =>
    queueStatuses.includes(order.status)
  ).length;

  const recent = [...orders]
    .sort((first, second) => second.id - first.id)
    .slice(0, 5);

  const pieData = ALL_STATUSES
    .map((status) => ({
      name: status,
      value: orders.filter(
        (order) => order.status === status
      ).length,
    }))
    .filter((item) => item.value > 0);

  const sourceMap: Record<string, number> = {};

  orders.forEach((order) => {
    sourceMap[order.source] =
      (sourceMap[order.source] ?? 0) +
      order.totalAmount;
  });

  const barData = Object.entries(sourceMap).map(
    ([source, revenue]) => {
      const platform = getPlatformConfig(source);

      return {
        source: platform.label,
        revenue,
        fill: platform.color,
      };
    }
  );

  if (isLoading) {
    return (
      <Box
        sx={{
          minHeight: 300,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return (
      <Alert severity="error">
        Failed to load dashboard data.
      </Alert>
    );
  }

  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: {
            xs: "column",
            sm: "row",
          },
          justifyContent: "space-between",
          alignItems: {
            xs: "flex-start",
            sm: "center",
          },
          gap: 2,
          mb: 3,
        }}
      >
        <Typography
          variant="h5"
          component="h1"
          sx={{
            fontWeight: 700,
          }}
        >
          Dashboard Overview
        </Typography>

        {myQueueCount > 0 && (
          <Button
            variant="contained"
            color="warning"
            startIcon={<FormatListBulletedIcon />}
            onClick={() => navigate("/queue")}
          >
            {myQueueCount} order
            {myQueueCount > 1 ? "s" : ""} waiting in your queue
          </Button>
        )}
      </Box>

      {/* KPI Cards */}
      <Grid
        container
        spacing={3}
        sx={{
          width: "100%",
          mb: 4,
        }}
      >
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Total Orders"
            value={orders.length}
            icon={<ShoppingCartIcon />}
            color="#1976d2"
            onClick={() => navigate("/orders")}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Total Revenue"
            value={`$${totalRevenue.toLocaleString()}`}
            icon={<AttachMoneyIcon />}
            color="#388e3c"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Shipped / Delivered"
            value={shipped}
            icon={<LocalShippingIcon />}
            color="#f57c00"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="My Queue"
            value={myQueueCount}
            icon={<FormatListBulletedIcon />}
            color={
              myQueueCount > 0
                ? "#c62828"
                : "#388e3c"
            }
            onClick={() => navigate("/queue")}
          />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid
        container
        spacing={3}
        sx={{
          width: "100%",
          mb: 4,
        }}
      >
        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper
            elevation={2}
            sx={{
              p: 2.5,
              height: "100%",
              boxSizing: "border-box",
            }}
          >
            <Typography
              variant="h6"
              sx={{ mb: 2 }}
            >
              Orders by Status
            </Typography>

            {pieData.length === 0 ? (
              <Typography
                sx={{
                  color: "text.secondary",
                  textAlign: "center",
                  py: 8,
                }}
              >
                No data available
              </Typography>
            ) : (
              <Box
                sx={{
                  width: "100%",
                  height: 300,
                }}
              >
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={90}
                      label={({ name, percent }) =>
                        `${name} ${(
                          (percent ?? 0) * 100
                        ).toFixed(0)}%`
                      }
                    >
                      {pieData.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={
                            PIE_COLORS[
                              index % PIE_COLORS.length
                            ]
                          }
                        />
                      ))}
                    </Pie>

                    <RTooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper
            elevation={2}
            sx={{
              p: 2.5,
              height: "100%",
              boxSizing: "border-box",
            }}
          >
            <Typography
              variant="h6"
              sx={{ mb: 2 }}
            >
              Revenue by Platform
            </Typography>

            {barData.length === 0 ? (
              <Typography
                sx={{
                  color: "text.secondary",
                  textAlign: "center",
                  py: 8,
                }}
              >
                No data available
              </Typography>
            ) : (
              <Box
                sx={{
                  width: "100%",
                  height: 300,
                }}
              >
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <BarChart
                    data={barData}
                    margin={{
                      top: 10,
                      right: 20,
                      left: 10,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="source" />

                    <YAxis
                      tickFormatter={(value: number) =>
                        `$${value.toLocaleString()}`
                      }
                    />

                    <RTooltip
                      formatter={(value) => [
                        `$${Number(value).toLocaleString()}`,
                        "Revenue",
                      ]}
                    />

                    <Bar
                      dataKey="revenue"
                      radius={[4, 4, 0, 0]}
                    >
                      {barData.map((entry) => (
                        <Cell
                          key={entry.source}
                          fill={entry.fill}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Recent Orders */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography
          variant="h6"
          sx={{ fontWeight: 600 }}
        >
          Recent Orders
        </Typography>

        <Button
          size="small"
          onClick={() => navigate("/orders")}
        >
          View all
        </Button>
      </Box>

      <TableContainer
        component={Paper}
        elevation={2}
      >
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: "primary.main" }}>
              {[
                "Order ID",
                "Customer",
                "Platform",
                "Amount",
                "Status",
                "Date",
              ].map((heading) => (
                <TableCell
                  key={heading}
                  sx={{
                    color: "white",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}
                >
                  {heading}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {recent.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  align="center"
                  sx={{ py: 4 }}
                >
                  No orders yet
                </TableCell>
              </TableRow>
            ) : (
              recent.map((order) => (
                <TableRow
                  key={order.id}
                  hover
                  onClick={() =>
                    navigate(`/orders/${order.id}`)
                  }
                  sx={{
                    cursor: "pointer",
                  }}
                >
                  <TableCell
                    sx={{
                      color: "primary.main",
                      fontWeight: 600,
                    }}
                  >
                    {order.externalOrderId}
                  </TableCell>

                  <TableCell>
                    {order.customerName}
                  </TableCell>

                  <TableCell>
                    <PlatformChip source={order.source} />
                  </TableCell>

                  <TableCell>
                    ${order.totalAmount.toLocaleString()}
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={order.status}
                      color={STATUS_COLORS[order.status]}
                      size="small"
                    />
                  </TableCell>

                  <TableCell>
                    {order.createdAt?.slice(0, 10) ?? "—"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default DashboardPage;