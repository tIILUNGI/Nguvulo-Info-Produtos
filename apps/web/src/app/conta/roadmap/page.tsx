import type { Metadata } from "next";
import { DashboardRoadmap } from "@/components/dashboard-roadmap";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Roadmap",
  description: "Acompanha o que está a ser construído na plataforma NGuvulo.",
  path: "/conta/roadmap",
  noIndex: true,
});

export default function Page() {
  return <DashboardRoadmap />;
}
