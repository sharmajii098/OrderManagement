import {
  Box, Typography, Grid, Card, CardContent, Chip, Divider,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, CircularProgress, Alert, Button, TextField, Dialog,
  DialogTitle, DialogContent, DialogActions, IconButton, Tooltip,
  Tabs, Tab,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import SendIcon from "@mui/icons-material/Send";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { getOrders } from "../../services/orderService";
import { sendShopifyWebhook } from "../../services/webhookService";
import { PLATFORMS, getPlatformConfig } from "../../config/platforms";
import PlatformChip from "../../components/common/PlatformChip";
import type { Order, OrderStatus } from "../../types/order";
import { toast } from "react-toastify";

const STATUS_COLORS: Record<OrderStatus, "default" | "info" | "warning" | "success" | "error" | "primary" | "secondary"> = {
  CREATED: "info", MANUFACTURED: "secondary", ASSEMBLED: "warning",
  PACKED: "warning", SHIPPED: "primary", DELIVERED: "success", CONFIRMED: "success",
};

const IntegrationsPage = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("ALL");
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [webhookForm, setWebhookForm] = useState({
    id: `SHPFY-${Date.now()}`,
    total_price: "1500",
    first_name: "John",
    last_name: "Doe",
  });

  const { data: orders = [], isLoading, isError } = useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: getOrders,
  });

  const webhookMutation = useMutation({
    mutationFn: () =>
      sendShopifyWebhook({
        id: webhookForm.id,
        total_price: webhookForm.total_price,
        customer: { first_name: webhookForm.first_name, last_name: webhookForm.last_name },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Shopify webhook sent — order imported!");
      setSimulatorOpen(false);
      setWebhookForm({ id: `SHPFY-${Date.now()}`, total_price: "1500", first_name: "John", last_name: "Doe" });
    },
    onError: () => toast.error("Webhook failed"),
  });

  // Build per-platform stats
  const platformStats = Object.keys(PLATFORMS).map((key) => {
    const platformOrders = orders.filter((o) => o.source?.toUpperCase() === key);
    const revenue = platformOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    return { key, config: PLATFORMS[key], count: platformOrders.length, revenue };
  });

  // Also catch any unknown platforms from real data
  const knownSources = new Set(Object.keys(PLATFORMS));
  const unknownSources = [...new Set(orders.map((o) => o.source?.toUpperCase()).filter((s) => s && !knownSources.has(s)))];

  const allTabs = ["ALL", ...Object.keys(PLATFORMS), ...unknownSources];

  const filteredOrders = activeTab === "ALL"
    ? orders
    : orders.filter((o) => o.source?.toUpperCase() === activeTab);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  if (isLoading) return <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}><CircularProgress /></Box>;
  if (isError) return <Alert severity="error">Failed to load integration data.</Alert>;

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h5">Platform Integrations</Typography>
        <Button
          variant="contained" startIcon={<SendIcon />}
          onClick={() => setSimulatorOpen(true)}
        >
          Test Shopify Webhook
        </Button>
      </Box>

      {/* Platform Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {platformStats.map(({ key, config, count, revenue }) => (
          <Grid key={key} size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              elevation={2}
              sx={{
                borderTop: `4px solid ${config.color}`,
                cursor: "pointer",
                transition: "transform 0.15s",
                "&:hover": { transform: "translateY(-2px)" },
              }}
              onClick={() => setActiveTab(key)}
            >
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                  <PlatformChip source={key} size="medium" />
                  {count > 0 && <CheckCircleIcon sx={{ color: config.color, fontSize: 20 }} />}
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700, mt: 1 }}>{count}</Typography>
                <Typography variant="body2" color="text.secondary">Orders</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: config.color, mt: 0.5 }}>
                  ${revenue.toLocaleString()} revenue
                </Typography>
                <Divider sx={{ my: 1.5 }} />
                <Typography variant="caption" color="text.secondary">{config.description}</Typography>
                {config.webhookPath && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 1 }}>
                    <Typography variant="caption" sx={{ color: config.color, fontFamily: "monospace", fontSize: 10 }}>
                      POST {config.webhookPath}
                    </Typography>
                    <Tooltip title="Copy webhook URL">
                      <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleCopy(`http://localhost:8087${config.webhookPath}`); }}>
                        <ContentCopyIcon sx={{ fontSize: 12 }} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Orders Table filtered by platform */}
      <Paper elevation={2}>
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: "divider", px: 2 }}
        >
          {allTabs.map((tab) => (
            <Tab
              key={tab}
              value={tab}
              label={
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <span>{tab === "ALL" ? "All Platforms" : getPlatformConfig(tab).label}</span>
                  <Chip
                    label={tab === "ALL" ? orders.length : orders.filter((o) => o.source?.toUpperCase() === tab).length}
                    size="small"
                    sx={{ height: 18, fontSize: 10 }}
                  />
                </Box>
              }
            />
          ))}
        </Tabs>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "primary.main" }}>
                {["ID", "Order ID", "Customer", "Platform", "Amount", "Status", "Date"].map((h) => (
                  <TableCell key={h} sx={{ color: "white", fontWeight: 600 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.length === 0 ? (
                <TableRow><TableCell colSpan={7} align="center">No orders for this platform</TableCell></TableRow>
              ) : (
                filteredOrders.map((order) => (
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
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Shopify Webhook Simulator Dialog */}
      <Dialog open={simulatorOpen} onClose={() => setSimulatorOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Shopify Webhook Simulator</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Simulate a Shopify order webhook — sends a POST to <code>/webhook/shopify/orders</code> and imports the order into OMS.
          </Typography>
          <TextField
            fullWidth label="Shopify Order ID" margin="normal"
            value={webhookForm.id}
            onChange={(e) => setWebhookForm((p) => ({ ...p, id: e.target.value }))}
          />
          <TextField
            fullWidth label="Total Price ($)" margin="normal" type="number"
            value={webhookForm.total_price}
            onChange={(e) => setWebhookForm((p) => ({ ...p, total_price: e.target.value }))}
          />
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              fullWidth label="First Name" margin="normal"
              value={webhookForm.first_name}
              onChange={(e) => setWebhookForm((p) => ({ ...p, first_name: e.target.value }))}
            />
            <TextField
              fullWidth label="Last Name" margin="normal"
              value={webhookForm.last_name}
              onChange={(e) => setWebhookForm((p) => ({ ...p, last_name: e.target.value }))}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setSimulatorOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            startIcon={webhookMutation.isPending ? <CircularProgress size={16} /> : <SendIcon />}
            disabled={webhookMutation.isPending}
            onClick={() => webhookMutation.mutate()}
          >
            Send Webhook
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default IntegrationsPage;
