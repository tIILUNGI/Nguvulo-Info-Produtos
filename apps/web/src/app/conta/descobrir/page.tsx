import type { Metadata } from "next";
import { DashboardDiscover } from "@/components/dashboard-discover";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Discover / Gestão",
  description: "Perfil público e presença dos teus produtos no marketplace NGuvulo.",
  path: "/conta/descobrir",
  noIndex: true,
});

export default function Page() {
  return <DashboardDiscover />;
}
