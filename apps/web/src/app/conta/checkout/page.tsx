import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Finalizar compra",
  description: "Conclui a tua compra na NGuvulo.",
  path: "/conta/checkout",
  noIndex: true,
});

export default function DashboardCheckoutPage() {
  return <CheckoutView />;
}
