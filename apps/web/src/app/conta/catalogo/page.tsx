import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardCatalog } from "@/components/dashboard-catalog";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Catálogo",
  description: "Explora produtos disponíveis na NGuvulo.",
  path: "/conta/catalogo",
  noIndex: true,
});

export default function CatalogPage() {
  return (
    <Suspense fallback={<div className="dashLoading"><div className="dashLoadingCard">A carregar catálogo...</div></div>}>
      <DashboardCatalog />
    </Suspense>
  );
}
