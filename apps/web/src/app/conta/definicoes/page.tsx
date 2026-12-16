import type { Metadata } from "next";
import { DashboardSettings } from "@/components/dashboard-settings";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Definições",
  description: "Definições da conta NGuvulo.",
  path: "/conta/definicoes",
  noIndex: true,
});

export default function SettingsPage() {
  return <DashboardSettings />;
}
