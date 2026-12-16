import type { Metadata } from "next";
import { DashboardIndicacoes } from "@/components/dashboard-indicacoes";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Indicações",
  description: "Partilha o teu link de indicação e acompanha o teu impacto na NGuvulo.",
  path: "/conta/indicacoes",
  noIndex: true,
});

export default function Page() {
  return <DashboardIndicacoes />;
}
