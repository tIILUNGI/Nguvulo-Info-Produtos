"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getCatalogProduct, type CatalogProductDetail } from "@/lib/commerce-api";
import { addCartItem } from "@/lib/cart";
import { formatKzMinor } from "@/lib/money";
import { SiteHeader } from "./site-header";
import { ArrowRight, Check, ShoppingBag, X } from "./icons";

export function PublicProductDetail({ slug }: { slug: string }) {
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
    <>
      <SiteHeader />
      <main className="productPublic">
        <div className="container">
          {loading ? <p style={{padding:"60px 0"}}>A carregar produto...</p> : !product ? (
            <div style={{padding:"60px 0"}}><h1>Produto não encontrado</h1><p><Link href="/#catalogo">Voltar ao catálogo</Link></p></div>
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
                  <h1 className="productDetailTitle">{product.title}</h1>
                  <p className="productDetailShort">{product.shortDescription || ""}</p>
                  <div className="productDetailPriceRow">
                    <strong className="productDetailPrice">{formatKzMinor(product.priceMinor)}</strong>
                    <span className="dashProductSeller">Por {product.seller}</span>
                  </div>
                  {notice ? (
                    <div className="toast" role="status" aria-live="polite">
                      <span className="toastIcon"><Check /></span>
                      <p>{notice}</p>
                      <Link className="toastAction" href="/checkout" onClick={() => setNotice(null)}>Finalizar compra</Link>
                      <button type="button" className="toastClose" aria-label="Fechar notificação" onClick={() => setNotice(null)}><X /></button>
                    </div>
                  ) : null}
                  <div className="dashFormActions">
                    <button type="button" className="btn btnOutline" onClick={addToCart}><ShoppingBag /> Adicionar ao carrinho</button>
                    <Link className="btn btnAccent" href="/checkout" onClick={addToCart}>Comprar agora <ArrowRight /></Link>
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
                </div>
              </section>
              <aside className="dashCard productDetailSide">
                <div className="dashCardHead"><div><h2>Partilhar produto</h2><p>QR code e link da página.</p></div></div>
                <div className="productQrBox">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrUrl} alt={`QR code de ${product.title}`} width={220} height={220} className="productQrImg" />
                </div>
                <div className="field">
                  <label>Link do produto</label>
                  <div className="inputWrap"><input readOnly value={publicUrl} onFocus={(e) => e.target.select()} /></div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
