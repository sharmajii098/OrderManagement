import type { Order } from "../types/order";

export const exportOrdersToCSV = (orders: Order[]) => {
  const headers = ["ID", "External Order ID", "Customer Name", "Source", "Total Amount", "Status", "Created At", "Updated At"];

  const rows = orders.map((o) => [
    o.id,
    o.externalOrderId,
    o.customerName,
    o.source,
    o.totalAmount,
    o.status,
    o.createdAt,
    o.updatedAt,
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell ?? ""}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `orders_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};
