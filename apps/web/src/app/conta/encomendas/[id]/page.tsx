import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderView } from "@/components/order-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Encomenda",
  description: "Detalhe da tua encomenda NGuvulo.",
  path: "/conta/encomendas",
  noIndex: true,
});

async function OrderContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderView orderId={id} />;
}

export default function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="accountPage">
          <div className="accountLoading" role="status">
            A carregar encomenda...
          </div>
        </div>
      }
    >
      <OrderContent params={params} />
    </Suspense>
  );
}
