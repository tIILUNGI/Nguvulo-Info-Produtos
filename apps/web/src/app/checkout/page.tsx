import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Finalizar compra",
  description: "Revê o carrinho, escolhe o método de pagamento e conclui a tua encomenda na NGuvulo.",
  path: "/checkout",
  noIndex: true,
});

export default function CheckoutPage() {
  return <CheckoutView />;
}
