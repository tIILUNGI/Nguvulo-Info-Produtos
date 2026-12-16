import type { Metadata } from "next";
import { DashboardEquipa } from "@/components/dashboard-equipa";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Equipa",
  description: "Convida pessoas para ajudar a gerir a tua conta na NGuvulo.",
  path: "/conta/equipa",
  noIndex: true,
});

export default function Page() {
  return <DashboardEquipa />;
}
