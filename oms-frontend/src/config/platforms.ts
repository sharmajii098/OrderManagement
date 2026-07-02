export interface PlatformConfig {
  label: string;
  color: string;
  bgColor: string;
  webhookPath: string | null;
  description: string;
}

export const PLATFORMS: Record<string, PlatformConfig> = {
  SHOPIFY: {
    label: "Shopify",
    color: "#96bf48",
    bgColor: "#f0f7e6",
    webhookPath: "/webhook/shopify/orders",
    description: "E-commerce platform. Webhook auto-imports orders on creation.",
  },
  AMAZON: {
    label: "Amazon",
    color: "#ff9900",
    bgColor: "#fff8ec",
    webhookPath: null,
    description: "Amazon Marketplace orders imported via API or manual entry.",
  },
  MEESHO: {
    label: "Meesho",
    color: "#9c3587",
    bgColor: "#f9edf7",
    webhookPath: null,
    description: "Meesho reseller platform orders.",
  },
  MANUAL: {
    label: "Manual",
    color: "#455a64",
    bgColor: "#f0f2f3",
    webhookPath: null,
    description: "Orders created manually through the OMS dashboard.",
  },
};

export const getPlatformConfig = (source: string): PlatformConfig =>
  PLATFORMS[source?.toUpperCase()] ?? {
    label: source,
    color: "#1976d2",
    bgColor: "#e3f2fd",
    webhookPath: null,
    description: "External platform",
  };
