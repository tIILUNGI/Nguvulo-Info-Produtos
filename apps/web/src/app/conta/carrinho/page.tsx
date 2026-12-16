import type { Metadata } from "next";
import { DashboardCart } from "@/components/dashboard-cart";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Carrinho",
  description: "O teu carrinho na NGuvulo.",
  path: "/conta/carrinho",
  noIndex: true,
});

export default function CartPage() {
  return <DashboardCart />;
}
