import api from "../api/axios";

export interface ShopifyWebhookPayload {
  id: string;
  total_price: string;
  customer: {
    first_name: string;
    last_name: string;
  };
}

export const sendShopifyWebhook = async (payload: ShopifyWebhookPayload): Promise<string> => {
  const res = await api.post<string>("/webhook/shopify/orders", payload);
  return res.data;
};
