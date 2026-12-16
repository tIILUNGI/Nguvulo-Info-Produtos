import type { Metadata } from "next";
import { DashboardPurchases } from "@/components/dashboard-purchases";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Minhas compras",
  description: "Histórico de compras na NGuvulo.",
  path: "/conta/compras",
  noIndex: true,
});

export default function PurchasesPage() {
  return <DashboardPurchases />;
}
