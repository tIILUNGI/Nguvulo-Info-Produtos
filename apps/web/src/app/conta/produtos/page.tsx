import type { Metadata } from "next";
import { DashboardProducts } from "@/components/dashboard-products";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Meus produtos",
  description: "Gere os teus produtos na NGuvulo.",
  path: "/conta/produtos",
  noIndex: true,
});

export default function ProductsPage() {
  return <DashboardProducts />;
}
