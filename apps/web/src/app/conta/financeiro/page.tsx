import type { Metadata } from "next";
import { DashboardFinanceiro } from "@/components/dashboard-financeiro";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Financeiro",
  description: "Acompanha o teu saldo, comissões e movimentos de vendas na NGuvulo.",
  path: "/conta/financeiro",
  noIndex: true,
});

export default function Page() {
  return <DashboardFinanceiro />;
}
