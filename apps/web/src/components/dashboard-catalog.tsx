"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { listCatalogProducts, type CatalogProduct } from "@/lib/commerce-api";
import { addCartItem } from "@/lib/cart";
import { formatKzMinor } from "@/lib/money";
import { DashboardShell } from "./dashboard-shell";
import { ArrowRight, Search, ShoppingBag, X } from "./icons";

export function DashboardCatalog() {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("todas");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listCatalogProducts().then((res) => {
      if (!active) return;
      if (res.ok) setProducts(res.data.products);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) map.set(p.category.slug, p.category.name);
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== "todas" && p.category.slug !== category) return false;
      if (!q) return true;
      return [p.title, p.category.name, p.typeLabel, p.seller].some((v) => (v || "").toLowerCase().includes(q));
    });
  }, [products, query, category]);

  function addToCart(p: CatalogProduct) {
    addCartItem(p.slug, 1);
    setNotice(`"${p.title}" foi adicionado ao carrinho.`);
    window.setTimeout(() => setNotice(null), 2600);
  }

  return (
    <DashboardShell title="Catálogo" subtitle="Explora os produtos disponíveis sem sair do sistema.">
      <section className="dashCard">
        <div className="dashCatalogBar">
          <div className="dashSearchWrap">
            <Search />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Pesquisar produtos..." />
          </div>
          <select className="dashSelect dashCatSelect" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="todas">Todas as categorias</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        {notice ? (
          <div className="toast" role="status" aria-live="polite">
            <span className="toastIcon"><ShoppingBag /></span>
            <p>{notice}</p>
            <Link className="toastAction" href="/conta/carrinho" onClick={() => setNotice(null)}>Ver carrinho</Link>
            <button type="button" className="toastClose" aria-label="Fechar notificação" onClick={() => setNotice(null)}><X /></button>
          </div>
        ) : null}
        {loading ? <p className="accountEmptyText">A carregar produtos...</p> : filtered.length === 0 ? (
          <div className="dashEmpty"><ShoppingBag /><p>Nenhum produto encontrado.</p></div>
        ) : (
          <div className="dashCatalogGrid">
            {filtered.map((p) => (
              <article key={p.id} className="dashProductCard">
                <Link href={`/conta/catalogo/${encodeURIComponent(p.slug)}`} className="dashProductMedia">
                  <Image src={p.image || "/images/prod-design.jpg"} alt={p.title} fill sizes="(max-width: 700px) 100vw, 320px" style={{ objectFit: "cover" }} />
                </Link>
                <div className="dashProductBody">
                  <div className="dashProductMeta">
                    <span className="typeBadge">{p.typeLabel || p.category.name}</span>
                    <span className="dashProductCategory">{p.category.name}</span>
                  </div>
                  <Link href={`/conta/catalogo/${encodeURIComponent(p.slug)}`} className="dashProductTitle">{p.title}</Link>
                  <p className="dashProductSeller">Por {p.seller}</p>
                  <div className="dashProductBottom">
                    <strong className="dashProductPrice">{formatKzMinor(p.priceMinor)}</strong>
                    <div className="dashProductActions">
                      <button type="button" className="btn btnOutline btnSmall" onClick={() => addToCart(p)}>Adicionar</button>
                      <Link className="btn btnAccent btnSmall" href={`/conta/catalogo/${encodeURIComponent(p.slug)}`}>Ver <ArrowRight /></Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
