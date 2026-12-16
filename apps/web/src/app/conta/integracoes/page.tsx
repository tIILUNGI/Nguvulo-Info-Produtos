import type { Metadata } from "next";
import { DashboardIntegracoes } from "@/components/dashboard-integracoes";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Integrações",
  description: "Conecta pagamentos, analytics e ferramentas ao teu negócio na NGuvulo.",
  path: "/conta/integracoes",
  noIndex: true,
});

export default function Page() {
  return <DashboardIntegracoes />;
}
