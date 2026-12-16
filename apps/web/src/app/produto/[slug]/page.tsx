import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicProductDetail } from "@/components/public-product-detail";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Produto",
  description: "Detalhes do produto na NGuvulo.",
  path: "/produto",
});

async function Content({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PublicProductDetail slug={slug} />;
}

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<main className="container" style={{padding:"60px 0"}}>A carregar...</main>}><Content params={params} /></Suspense>;
}
