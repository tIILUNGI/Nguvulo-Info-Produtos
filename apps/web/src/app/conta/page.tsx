import type { Metadata } from "next";
import { DashboardOverview } from "@/components/dashboard-overview";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Painel",
  description: "Gere as tuas compras, produtos e conta NGuvulo.",
  path: "/conta",
  noIndex: true,
});

export default function AccountPage() {
  return <DashboardOverview />;
}
