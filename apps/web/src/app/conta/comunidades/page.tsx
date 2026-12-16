import type { Metadata } from "next";
import { DashboardComunidades } from "@/components/dashboard-comunidades";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Comunidades",
  description: "Reúne os teus clientes e alunos em comunidades na NGuvulo.",
  path: "/conta/comunidades",
  noIndex: true,
});

export default function Page() {
  return <DashboardComunidades />;
}
