import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardEditProduct } from "@/components/dashboard-edit-product";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Editar produto",
  description: "Editar produto na NGuvulo.",
  path: "/conta/produtos",
  noIndex: true,
});

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DashboardEditProduct productId={id} />;
}

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="dashLoading"><div className="dashLoadingCard">A carregar...</div></div>}><Content params={params} /></Suspense>;
}
