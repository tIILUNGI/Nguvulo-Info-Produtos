"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getCatalogProduct, type CatalogProductDetail } from "@/lib/commerce-api";
import { addCartItem } from "@/lib/cart";
import { formatKzMinor } from "@/lib/money";
import { DashboardShell } from "./dashboard-shell";
import { ArrowRight, Check, ShoppingBag, X } from "./icons";

export function DashboardProductDetail({ slug }: { slug: string }) {
  const [product, setProduct] = useState<CatalogProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");

  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => {
    let active = true;
    getCatalogProduct(slug).then((res) => {
      if (!active) return;
      if (res.ok) setProduct(res.data.product);
      setLoading(false);
    });
    return () => { active = false; };
  }, [slug]);

  function addToCart() {
    if (!product) return;
    addCartItem(product.slug, 1);
    setNotice("Produto adicionado ao carrinho.");
    window.setTimeout(() => setNotice(null), 2600);
  }

  const publicUrl = origin ? `${origin}/produto/${encodeURIComponent(slug)}` : `/produto/${encodeURIComponent(slug)}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=0&data=${encodeURIComponent(publicUrl)}`;

  return (
    <DashboardShell title={product?.title || "Produto"} subtitle="Detalhes do produto.">
      {loading ? <p className="accountEmptyText">A carregar produto...</p> : !product ? (
        <section className="dashCard"><p className="accountEmptyText">Produto não encontrado.</p></section>
      ) : (
        <div className="productDetailGrid">
          <section className="dashCard productDetailMain">
            <div className="productDetailMedia">
              <Image src={product.image || "/images/prod-design.jpg"} alt={product.title} fill sizes="(max-width: 900px) 100vw, 700px" style={{ objectFit: "cover" }} />
            </div>
            <div className="productDetailBody">
              <div className="dashProductMeta">
                <span className="typeBadge">{product.typeLabel || product.category.name}</span>
                <span className="dashProductCategory">{product.category.name}</span>
              </div>
              <h2 className="productDetailTitle">{product.title}</h2>
              <p className="productDetailShort">{product.shortDescription || ""}</p>
              <div className="productDetailPriceRow">
                <strong className="productDetailPrice">{formatKzMinor(product.priceMinor)}</strong>
                <span className="dashProductSeller">Por {product.seller}</span>
              </div>
              {notice ? (
                <div className="toast" role="status" aria-live="polite">
                  <span className="toastIcon"><Check /></span>
                  <p>{notice}</p>
                  <Link className="toastAction" href="/conta/carrinho" onClick={() => setNotice(null)}>Ver carrinho</Link>
                  <button type="button" className="toastClose" aria-label="Fechar notificação" onClick={() => setNotice(null)}><X /></button>
                </div>
              ) : null}
              <div className="dashFormActions">
                <button type="button" className="btn btnOutline" onClick={addToCart}><ShoppingBag /> Adicionar ao carrinho</button>
                <Link className="btn btnAccent" href="/conta/checkout" onClick={addToCart}>Comprar agora <ArrowRight /></Link>
              </div>
              <div className="productDetailBlock">
                <h3>Descrição</h3>
                <p>{product.description}</p>
              </div>
              {product.includes?.length ? (
                <div className="productDetailBlock">
                  <h3>O que inclui</h3>
                  <ul className="productIncludes">{product.includes.map((it) => <li key={it}>{it}</li>)}</ul>
                </div>
              ) : null}
              <div className="productDetailBlock">
                <h3>Detalhes</h3>
                <div className="reviewList">
                  <div className="reviewRow"><span>Tipo</span><strong>{product.typeLabel}</strong></div>
                  <div className="reviewRow"><span>Entrega/acesso</span><strong>{product.delivery}</strong></div>
                  <div className="reviewRow"><span>Vendedor</span><strong>{product.seller}</strong></div>
                </div>
              </div>
            </div>
          </section>
          <aside className="dashCard productDetailSide">
            <div className="dashCardHead"><div><h2>Partilhar produto</h2><p>QR code e link da página do produto.</p></div></div>
            <div className="productQrBox">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrUrl} alt={`QR code de ${product.title}`} width={220} height={220} className="productQrImg" />
            </div>
            <div className="field">
              <label>Link do produto</label>
              <div className="inputWrap"><input readOnly value={publicUrl} onFocus={(e) => e.target.select()} /></div>
              <span className="dashHelp">Partilha este link com os teus clientes.</span>
            </div>
          </aside>
        </div>
      )}
    </DashboardShell>
  );
}
