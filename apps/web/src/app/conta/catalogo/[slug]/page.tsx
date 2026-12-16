import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardProductDetail } from "@/components/dashboard-product-detail";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Produto",
  description: "Detalhes do produto na NGuvulo.",
  path: "/conta/catalogo",
  noIndex: true,
});

async function Content({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <DashboardProductDetail slug={slug} />;
}

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<div className="dashLoading"><div className="dashLoadingCard">A carregar...</div></div>}><Content params={params} /></Suspense>;
}
