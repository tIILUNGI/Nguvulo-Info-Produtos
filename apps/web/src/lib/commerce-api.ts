import { authenticatedRequest, request } from "./auth-api";

export type PaymentMethod = "MULTICAIXA_EXPRESS" | "BANK_TRANSFER";
export type DeliveryType = "DIGITAL" | "PHYSICAL_DELIVERY";
export type OrderStatus = "PENDING_PAYMENT" | "PAID" | "CANCELLED" | "REFUNDED";

export type PaymentInfo = {
  provider: string;
  simulated: boolean;
  methods: Array<{ value: PaymentMethod; label: string }>;
};

export type OrderItem = {
  id: string;
  slug: string;
  title: string;
  productType: string;
  typeLabel: string;
  unitPriceMinor: number;
  quantity: number;
  lineTotalMinor: number;
  image: string;
  seller: string;
  delivery: string;
  includes: string[];
  digitalFileUrl?: string | null;
  digitalFileName?: string | null;
  youtubeLinks?: string[];
  previewUrl?: string | null;
};

export type OrderPayment = {
  provider: string;
  simulated: boolean;
  status: string;
  reference: string | null;
  amountMinor: number;
  currency: string;
  paidAt: string | null;
};

export type OrderDelivery = {
  name: string | null;
  phone: string | null;
  province: string | null;
  city: string | null;
  address1: string | null;
  address2: string | null;
};

export type Order = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentMethodLabel: string;
  deliveryType: DeliveryType;
  currency: string;
  subtotalMinor: number;
  totalMinor: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  delivery: OrderDelivery | null;
  notes: string | null;
  placedAt: string;
  paidAt: string | null;
  createdAt: string;
  deletedAt?: string | null;
  itemCount: number;
  payment: OrderPayment | null;
  items: OrderItem[];
};

export type CreateOrderInput = {
  items: Array<{ slug: string; quantity: number }>;
  paymentMethod: PaymentMethod;
  customerPhone?: string;
  delivery?: {
    fullName: string;
    phone: string;
    province: string;
    city: string;
    address1: string;
    address2?: string;
  };
  notes?: string;
};

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "A aguardar pagamento",
  PAID: "Pago",
  CANCELLED: "Cancelada",
  REFUNDED: "Reembolsada",
};

export function getPaymentInfo() {
  return request<PaymentInfo>("/orders/payment-info");
}

export function createOrder(input: CreateOrderInput) {
  return authenticatedRequest<{ order: Order }>("/orders", {
    method: "POST",
    body: input,
  });
}

export function payOrder(orderId: string) {
  return authenticatedRequest<{ order: Order }>(
    `/orders/${encodeURIComponent(orderId)}/pay`,
    { method: "POST", body: {} },
  );
}

export function listOrders() {
  return authenticatedRequest<{ orders: Order[] }>("/orders");
}

export function getOrder(orderId: string) {
  return authenticatedRequest<{ order: Order }>(
    `/orders/${encodeURIComponent(orderId)}`,
  );
}
export type SellerProduct = {
  id: string;
  slug: string;
  title: string;
  type: string;
  status: string;
  priceMinor: number;
  currency: string;
  shortDescription: string | null;
  description: string;
  image: string;
  category: { slug: string; name: string };
  createdAt: string;
  updatedAt: string;
};

export type DashboardSummary = {
  ordersCount: number;
  paidOrdersCount: number;
  totalSpentMinor: number;
  productsCount: number;
  publishedProductsCount: number;
  affiliateActive: boolean;
  affiliateCode: string | null;
};

export function getDashboardSummary() {
  return authenticatedRequest<{ summary: DashboardSummary }>("/seller/summary");
}

export type MarketTopProduct = {
  productId: string;
  slug: string;
  title: string;
  type: string;
  typeLabel: string;
  image: string;
  seller: string;
  priceMinor: number;
  unitsSold: number;
  ordersCount: number;
  revenueMinor: number;
  rank: number;
};

export type MarketTopSeller = {
  seller: string;
  unitsSold: number;
  ordersCount: number;
  revenueMinor: number;
  rank: number;
};

export type MarketSuggestion = {
  categorySlug: string;
  categoryName: string;
  type: string;
  typeLabel: string;
  title: string;
  reason: string;
  demandUnits: number;
  supplyCount: number;
  suggestedPriceMinor: number;
};

export type MarketInsights = {
  topProducts: MarketTopProduct[];
  topSellers: MarketTopSeller[];
  suggestions: MarketSuggestion[];
  stats: { paidOrdersCount: number; unitsSold: number; activeSellers: number };
};

export function getMarketInsights() {
  return authenticatedRequest<{ insights: MarketInsights }>("/seller/insights");
}

export function listMyProducts(filter?: "active" | "archived" | "trash") {
  const q = filter ? '?filter=' + encodeURIComponent(filter) : '';
  return authenticatedRequest<{ products: SellerProduct[] }>('/seller/products' + q);
}

export function listCategories() {
  return request<{ categories: Array<{ id: string; name: string; slug: string }> }>("/catalog/categories");
}

export function createMyProduct(input: {
  title: string;
  shortDescription: string;
  description: string;
  type: string;
  categorySlug: string;
  priceKz: number;
  image?: string;
}) {
  return authenticatedRequest<{ product: { id: string; slug: string; title: string; status: string } }>("/seller/products", {
    method: "POST",
    body: input,
  });
}

export function updateMyProduct(id: string, input: Record<string, unknown>) {
  return authenticatedRequest<{ product: { id: string; slug: string; title: string; status: string } }>(`/seller/products/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: input,
  });
}

export function getAffiliateMe() {
  return authenticatedRequest<{ affiliate: { id: string; code: string; isActive: boolean; totalClicks: number; createdAt: string } }>("/affiliate/me");
}
export function getMyProduct(id: string) {
  return authenticatedRequest<{ product: any }>(`/seller/products/${encodeURIComponent(id)}`);
}
export function deleteMyProduct(id: string) {
  return authenticatedRequest<{ deleted?: boolean }>(`/seller/products/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function archiveMyProduct(id: string) {
  return authenticatedRequest<{ archived?: boolean }>(`/seller/products/${encodeURIComponent(id)}/archive`, { method: "POST", body: {} });
}

export function restoreMyProduct(id: string) {
  return authenticatedRequest<{ restored?: boolean }>(`/seller/products/${encodeURIComponent(id)}/restore`, { method: "POST", body: {} });
}

export function purgeMyTrash() {
  return authenticatedRequest<{ purged: number }>("/seller/products/purge-trash", { method: "POST", body: {} });
}
export type SellerSale = {
  id: string;
  orderNumber: string;
  orderId: string;
  title: string;
  productTitle: string;
  quantity: number;
  lineTotalMinor: number;
  totalMinor: number;
  sellerNetMinor: number;
  commissionMinor: number;
  status: string;
  placedAt: string;
  createdAt: string;
  customerName: string;
};

export function listMySales() {
  return authenticatedRequest<{ sales: SellerSale[]; totalMinor: number; count: number }>("/seller/sales");
}
export function trackAffiliate(code: string) {
  return request<{ ok: boolean }>(`/affiliate/track/${encodeURIComponent(code)}`, { method: "POST", body: {} });
}
export async function uploadFile(file: File, onProgress?: (pct: number) => void) {
  const form = new FormData();
  form.append('file', file);
  const result = await new Promise<{ status: number; data: any }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/v1/uploads');
    xhr.withCredentials = true;
    xhr.upload.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => {
      let data: any = null;
      try { data = xhr.responseText ? JSON.parse(xhr.responseText) : null; } catch { data = null; }
      resolve({ status: xhr.status, data });
    };
    xhr.onerror = () => reject(new Error('network'));
    xhr.send(form);
  }).catch(() => null);
  if (result && result.status >= 200 && result.status < 300 && result.data?.file) {
    return { ok: true as const, status: result.status, data: result.data as { file: { url: string; originalName: string; mimeType: string; size: number } } };
  }
  return { ok: false as const, status: result?.status ?? 0, message: result?.data?.message || 'Não foi possível enviar o ficheiro.' };
}

export type CatalogProduct = {
  id: string; slug: string; title: string; type: string; typeLabel: string;
  priceMinor: number; currency: string; category: { slug: string; name: string };
  image: string; seller: string; delivery: string; includes: string[];
};
export function listCatalogProducts() { return request<{ products: CatalogProduct[] }>('/catalog/products'); }

export type CatalogProductDetail = CatalogProduct & { description: string; shortDescription: string | null; digitalFileName?: string | null; youtubeLinks?: string[]; stock?: number | null };
export function getCatalogProduct(slug: string) { return request<{ product: CatalogProductDetail }>(`/catalog/products/${encodeURIComponent(slug)}`); }
