"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { changeCartItemQuantity, getCartServerSnapshot, getCartSnapshot, removeCartItem, subscribeCart } from "@/lib/cart";
import { resolveCartProduct } from "@/lib/cart-products";
import { listCatalogProducts, type CatalogProduct } from "@/lib/commerce-api";
import { formatKzMinor } from "@/lib/money";
import { DashboardShell } from "./dashboard-shell";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash } from "./icons";

export function DashboardCart() {
  const cart = useSyncExternalStore(subscribeCart, getCartSnapshot, getCartServerSnapshot);
  const [products, setProducts] = useState<CatalogProduct[]>([]);

  useEffect(() => {
    let active = true;
    listCatalogProducts().then((res) => {
      if (active && res.ok) setProducts(res.data.products);
    });
    return () => { active = false; };
  }, []);

  const items = useMemo(() => {
    return Object.entries(cart)
      .filter(([, quantity]) => quantity > 0)
      .map(([slug, quantity]) => {
        const resolved = resolveCartProduct(slug, products);
        return {
          slug,
          quantity,
          title: resolved?.title || slug,
          image: resolved?.image || "/images/prod-design.jpg",
          seller: resolved?.seller || "NGuvulo",
          typeLabel: resolved?.typeLabel || "Produto",
          priceMinor: resolved?.priceMinor || 0,
        };
      });
  }, [cart, products]);

  const totalMinor = items.reduce((sum, item) => sum + item.priceMinor * item.quantity, 0);

  return (
    <DashboardShell title="Carrinho" subtitle="Revê os teus produtos antes de finalizar a compra.">
      <section className="dashCard">
        <div className="dashCardHead">
          <div>
            <h2>Os teus produtos</h2>
            <p>{items.length === 0 ? "O carrinho está vazio." : `${items.length} item(ns) no carrinho.`}</p>
          </div>
        </div>
        {items.length === 0 ? (
          <div className="dashEmpty">
            <ShoppingBag />
            <p>O teu carrinho está vazio.</p>
            <Link className="btn btnAccent btnSmall" href="/conta/catalogo">Explorar catálogo <ArrowRight /></Link>
          </div>
        ) : (
          <div className="dashCart">
            {items.map((item) => (
              <div key={item.slug} className="dashCartItem">
                <div className="dashCartMedia">
                  <Image src={item.image} alt={item.title} fill sizes="96px" style={{ objectFit: "cover" }} />
                </div>
                <div className="dashCartBody">
                  <div className="dashCartTop">
                    <div className="dashCartInfo">
                      <strong className="dashCartTitle">{item.title}</strong>
                      <p className="dashCartMeta">{item.seller} · {item.typeLabel}</p>
                    </div>
                    <button type="button" className="dashCartRemove" aria-label="Remover" onClick={() => { if (window.confirm(`Tens a certeza que pretendes remover "${item.title}" do carrinho?`)) removeCartItem(item.slug); }}><Trash /></button>
                  </div>
                  <div className="dashCartBottom">
                    <div className="dashCartQty">
                      <button type="button" onClick={() => changeCartItemQuantity(item.slug, -1)} aria-label="Diminuir"><Minus /></button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => changeCartItemQuantity(item.slug, 1)} aria-label="Aumentar"><Plus /></button>
                    </div>
                    <strong className="dashCartPrice">{formatKzMinor(item.priceMinor * item.quantity)}</strong>
                  </div>
                </div>
              </div>
            ))}
            <div className="dashCartFooter">
              <div className="dashCartTotal"><span>Total</span><strong>{formatKzMinor(totalMinor)}</strong></div>
              <div className="dashFormActions">
                <Link className="btn btnOutline" href="/conta/catalogo">Continuar a comprar</Link>
                <Link className="btn btnAccent" href="/conta/checkout">Finalizar compra <ArrowRight /></Link>
              </div>
            </div>
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
