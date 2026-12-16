import type { Metadata } from "next";
import { DashboardNewProduct } from "@/components/dashboard-new-product";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Novo produto",
  description: "Criar um produto na NGuvulo.",
  path: "/conta/produtos/novo",
  noIndex: true,
});

export default function NewProductPage() {
  return <DashboardNewProduct />;
}
