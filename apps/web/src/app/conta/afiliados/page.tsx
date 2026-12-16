import type { Metadata } from "next";
import { DashboardAffiliate } from "@/components/dashboard-affiliate";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Afiliados",
  description: "Programa de afiliados NGuvulo.",
  path: "/conta/afiliados",
  noIndex: true,
});

export default function AffiliatePage() {
  return <DashboardAffiliate />;
}
