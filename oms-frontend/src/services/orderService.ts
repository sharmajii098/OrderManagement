import api from "../api/axios";
import type { Order, CreateOrderRequest, UpdateOrderStatusRequest, OrderStatus } from "../types/order";

export const getOrders = async (): Promise<Order[]> => {
  const res = await api.get<Order[]>("/orders");
  return res.data;
};

export const getOrderById = async (id: number): Promise<Order> => {
  const res = await api.get<Order>(`/orders/${id}`);
  return res.data;
};

export const getOrdersByStatus = async (status: OrderStatus): Promise<Order[]> => {
  const res = await api.get<Order[]>(`/orders/status/${status}`);
  return res.data;
};

export const createOrder = async (data: CreateOrderRequest): Promise<Order> => {
  const res = await api.post<Order>("/orders", data);
  return res.data;
};

export const updateOrderStatus = async (
  id: number,
  data: UpdateOrderStatusRequest,
  role: string
): Promise<Order> => {
  const res = await api.put<Order>(`/orders/${id}/status`, data, {
    headers: { "X-Auth-Role": role },
  });
  return res.data;
};

export const deleteOrder = async (id: number): Promise<void> => {
  await api.delete(`/orders/${id}`);
};
