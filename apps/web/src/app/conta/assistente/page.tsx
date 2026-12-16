import type { Metadata } from "next";
import { DashboardAssistente } from "@/components/dashboard-assistente";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Assistente IA",
  description: "Ajuda prática para gerir o teu negócio na NGuvulo.",
  path: "/conta/assistente",
  noIndex: true,
});

export default function Page() {
  return <DashboardAssistente />;
}
