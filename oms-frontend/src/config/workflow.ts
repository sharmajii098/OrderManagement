import type { OrderStatus } from "../types/order";

export interface WorkflowTransition {
  from: OrderStatus;
  to: OrderStatus;
  label: string;
}

// Mirrors backend WorkflowRules.java exactly
export const ROLE_TRANSITIONS: Record<string, WorkflowTransition[]> = {
  ADMIN: [
    { from: "CREATED", to: "MANUFACTURED", label: "Start Manufacturing" },
    { from: "MANUFACTURED", to: "ASSEMBLED", label: "Start Assembling" },
    { from: "ASSEMBLED", to: "PACKED", label: "Start Packing" },
    { from: "PACKED", to: "SHIPPED", label: "Ship Order" },
    { from: "SHIPPED", to: "DELIVERED", label: "Mark Delivered" },
  ],
  MANUFACTURING: [
    { from: "CREATED", to: "MANUFACTURED", label: "Mark as Manufactured" },
  ],
  ASSEMBLING: [
    { from: "MANUFACTURED", to: "ASSEMBLED", label: "Mark as Assembled" },
  ],
  PACKAGING: [
    { from: "ASSEMBLED", to: "PACKED", label: "Mark as Packed" },
  ],
  SHIPPING: [
    { from: "PACKED", to: "SHIPPED", label: "Ship Order" },
    { from: "SHIPPED", to: "DELIVERED", label: "Mark Delivered" },
  ],
};

// Which status a role is responsible for (their queue filter)
export const ROLE_QUEUE_STATUS: Record<string, OrderStatus[]> = {
  ADMIN: ["CREATED", "MANUFACTURED", "ASSEMBLED", "PACKED", "SHIPPED"],
  MANUFACTURING: ["CREATED"],
  ASSEMBLING: ["MANUFACTURED"],
  PACKAGING: ["ASSEMBLED"],
  SHIPPING: ["PACKED", "SHIPPED"],
};

export const getNextStatus = (role: string, currentStatus: OrderStatus): WorkflowTransition | null => {
  const transitions = ROLE_TRANSITIONS[role] ?? [];
  return transitions.find((t) => t.from === currentStatus) ?? null;
};
