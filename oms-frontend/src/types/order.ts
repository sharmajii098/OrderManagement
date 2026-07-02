export type OrderStatus =
  | "CREATED"
  | "MANUFACTURED"
  | "ASSEMBLED"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED"
  | "CONFIRMED";

export interface Order {
  id: number;
  externalOrderId: string;
  source: string;
  customerName: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderRequest {
  externalOrderId: string;
  source: string;
  customerName: string;
  totalAmount: number;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}
