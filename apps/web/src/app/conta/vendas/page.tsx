import type { Metadata } from "next";
import { DashboardSales } from "@/components/dashboard-sales";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Vendas",
  description: "Vendas recebidas na NGuvulo.",
  path: "/conta/vendas",
  noIndex: true,
});

export default function SalesPage() {
  return <DashboardSales />;
}
