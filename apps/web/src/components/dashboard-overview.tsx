"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { getMe, type AuthUser } from "@/lib/auth-api";
import {
  getDashboardSummary,
  getMarketInsights,
  listMySales,
  listOrders,
  orderStatusLabels,
  type DashboardSummary,
  type MarketInsights,
  type Order,
} from "@/lib/commerce-api";
import { formatKzMinor } from "@/lib/money";
import { DashboardShell } from "./dashboard-shell";
import { ArrowRight, BarChart, Package, Plus, ShoppingBag, Sparkles, Store, Users } from "./icons";

type Sale = { totalMinor: number; status: string; createdAt: string; orderNumber: string; productTitle: string; buyerName?: string };

export function DashboardOverview() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [insights, setInsights] = useState<MarketInsights | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      const [me, sum, ord, sal] = await Promise.all([getMe(), getDashboardSummary(), listOrders(), listMySales()]);
      if (!active) return;
      if (me.ok) setUser(me.data.user);
      if (sum.ok) setSummary(sum.data.summary);
      if (ord.ok) setOrders(ord.data.orders.slice(0, 5));
      if (sal.ok) setSales((sal.data.sales || []) as any);
    }
    void load();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    getMarketInsights().then((res) => {
      if (active && res.ok) setInsights(res.data.insights);
    });
    return () => { active = false; };
  }, []);

  const salesStats = useMemo(() => {
    const paid = sales.filter((s) => s.status === "PAID");
    const gross = paid.reduce((n, s) => n + (s.totalMinor || 0), 0);
    const avg = paid.length ? Math.round(gross / paid.length) : 0;
    return { paidCount: paid.length, gross, avg };
  }, [sales]);

  const topProducts = insights?.topProducts ?? [];
  const topSellers = insights?.topSellers ?? [];
  const suggestions = insights?.suggestions ?? [];
  const topSellerUnits = topSellers[0]?.unitsSold || 1;
  const totalRevenueMinor = topSellers.reduce((sum, seller) => sum + (seller.revenueMinor || 0), 0);

  return (
    <DashboardShell title={`Olá, ${user?.name?.split(" ")[0] || "bem-vindo"}`} subtitle="Gere o teu negócio com dados reais e em tempo real.">
      <section className="dashKpis">
        <div className="dashKpi"><span className="dashKpiLabel">Vendas pagas</span><strong className="dashKpiValue">{formatKzMinor(salesStats.gross)}</strong><span className="dashKpiHint">{salesStats.paidCount} venda(s) no total</span></div>
        <div className="dashKpi"><span className="dashKpiLabel">Ticket médio</span><strong className="dashKpiValue">{formatKzMinor(salesStats.avg)}</strong><span className="dashKpiHint">Média por venda paga</span></div>
        <div className="dashKpi"><span className="dashKpiLabel">Compras</span><strong className="dashKpiValue">{summary?.ordersCount ?? 0}</strong><span className="dashKpiHint">{summary?.paidOrdersCount ?? 0} pagas · {formatKzMinor(summary?.totalSpentMinor ?? 0)}</span></div>
        <div className="dashKpi"><span className="dashKpiLabel">Produtos</span><strong className="dashKpiValue">{summary?.productsCount ?? 0}</strong><span className="dashKpiHint">{summary?.publishedProductsCount ?? 0} publicados</span></div>
      </section>

      <section className="dashCard dashShowcase">
        <div className="dashCardHead">
          <div>
            <h2>Produtos mais comprados</h2>
            <p>O ranking dos produtos que mais saem na plataforma.</p>
          </div>
          <Link className="dashLink" href="/conta/catalogo">Ver catálogo <ArrowRight /></Link>
        </div>
        {topProducts.length === 0 ? (
          <div className="dashEmpty">
            <ShoppingBag />
            <p>Ainda não há compras registadas.</p>
            <span className="dashMuted">Quando as primeiras vendas forem pagas, os produtos mais comprados aparecem aqui.</span>
          </div>
        ) : (
          <div className="dashTopProducts">
            {topProducts.map((product) => (
              <Link
                key={product.productId}
                href={`/conta/catalogo/${encodeURIComponent(product.slug)}`}
                className={`dashTopProduct${product.rank === 1 ? " isFirst" : ""}`}
              >
                <span className="dashTopProductRank">#{product.rank}</span>
                <span className="dashTopProductMedia">
                  <Image
                    src={product.image || "/images/prod-design.jpg"}
                    alt=""
                    fill
                    sizes="(max-width: 700px) 50vw, 180px"
                    style={{ objectFit: "cover" }}
                  />
                </span>
                <span className="dashTopProductType">{product.typeLabel}</span>
                <strong>{product.title}</strong>
                <small>{product.seller}</small>
                <span className="dashTopProductSales">
                  <strong>{product.unitsSold}</strong> {product.unitsSold === 1 ? "unidade vendida" : "unidades vendidas"}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="dashInsightGrid">
        <section className="dashCard">
          <div className="dashCardHead">
            <div>
              <h2>Ranking de vendedores</h2>
              <p>Quem mais está a vender na NGuvulo.</p>
            </div>
            <span className="dashInsightBadge"><BarChart /> {insights?.stats.paidOrdersCount ?? 0} encomendas pagas</span>
          </div>
          {topSellers.length === 0 ? (
            <div className="dashEmpty"><Store /><p>Sem vendedores com vendas pagas.</p><span className="dashMuted">O ranking aparece assim que houver vendas.</span></div>
          ) : (
            <>
              <ol className="dashSellerRank">
                {topSellers.map((seller) => (
                  <li key={seller.seller} className="dashSellerRow">
                    <span className={`dashSellerPos${seller.rank <= 3 ? " isTop" : ""}`}>{seller.rank}</span>
                    <div className="dashSellerInfo">
                      <div className="dashSellerLine">
                        <strong>{seller.seller}</strong>
                        <span>{seller.unitsSold} {seller.unitsSold === 1 ? "unidade" : "unidades"} · {seller.ordersCount} {seller.ordersCount === 1 ? "venda" : "vendas"}</span>
                      </div>
                      <span className="dashSellerBar">
                        <span style={{ width: `${Math.max(8, Math.round((seller.unitsSold / topSellerUnits) * 100))}%` }} />
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="dashMarketStats">
                <div className="dashMarketStat"><strong>{insights?.stats.unitsSold ?? 0}</strong><span>unidades vendidas</span></div>
                <div className="dashMarketStat"><strong>{formatKzMinor(totalRevenueMinor)}</strong><span>receita registada</span></div>
                <div className="dashMarketStat"><strong>{insights?.stats.activeSellers ?? 0}</strong><span>vendedores activos</span></div>
                <div className="dashMarketStat"><strong>{insights?.stats.paidOrdersCount ?? 0}</strong><span>encomendas pagas</span></div>
              </div>
            </>
          )}
        </section>

        <section className="dashCard">
          <div className="dashCardHead">
            <div>
              <h2>Sugestões de produtos</h2>
              <p>Oportunidades para quem vende na NGuvulo.</p>
            </div>
            <Link className="dashLink" href="/conta/produtos/novo">Criar produto <Plus /></Link>
          </div>
          {suggestions.length === 0 ? (
            <div className="dashEmpty"><Sparkles /><p>Sem sugestões no momento.</p></div>
          ) : (
            <div className="dashSuggestions">
              {suggestions.map((suggestion) => (
                <div key={`${suggestion.categorySlug}-${suggestion.type}`} className="dashSuggestion">
                  <span className="dashSuggestionIcon"><Sparkles /></span>
                  <div className="dashSuggestionBody">
                    <div className="dashSuggestionTop">
                      <strong>{suggestion.title}</strong>
                      <span className="typeBadge">{suggestion.categoryName}</span>
                    </div>
                    <p>{suggestion.reason}</p>
                    {suggestion.suggestedPriceMinor > 0 && (
                      <small>Preço médio praticado: {formatKzMinor(suggestion.suggestedPriceMinor)}</small>
                    )}
                  </div>
                  <Link
                    className="btn btnOutline btnSmall"
                    href={`/conta/produtos/novo?type=${encodeURIComponent(suggestion.type)}&category=${encodeURIComponent(suggestion.categorySlug)}`}
                  >
                    Criar <ArrowRight />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="dashGrid">
        <section className="dashCard">
          <div className="dashCardHead">
            <div>
              <h2>Vendas recentes</h2>
              <p>As últimas vendas dos teus produtos.</p>
            </div>
            <Link className="dashLink" href="/conta/vendas">Ver vendas <ArrowRight /></Link>
          </div>
          {sales.length === 0 ? (
            <div className="dashEmpty"><ShoppingBag /><p>Sem vendas no momento.</p><span className="dashMuted">Quando venderes, os dados aparecem aqui.</span></div>
          ) : (
            <div className="dashList">
              {sales.slice(0, 5).map((s, i) => (
                <div key={i} className="dashListRow">
                  <div><strong>{s.productTitle}</strong><p className="dashMuted">{s.orderNumber} · {new Date(s.createdAt).toLocaleDateString("pt-AO")}</p></div>
                  <div style={{ textAlign: "right" }}><strong>{formatKzMinor(s.totalMinor)}</strong><p className="dashMuted">{s.status === "PAID" ? "Pago" : "Pendente"}</p></div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashCard">
          <div className="dashCardHead">
            <div>
              <h2>Ações rápidas</h2>
              <p>O que queres fazer agora?</p>
            </div>
          </div>
          <div className="dashQuickActions">
            <Link className="dashQuickAction" href="/conta/produtos/novo"><span className="dashQuickIcon"><Plus /></span><span><strong>Criar produto</strong><small>Publica algo para vender</small></span></Link>
            <Link className="dashQuickAction" href="/conta/produtos"><span className="dashQuickIcon"><Package /></span><span><strong>Meus produtos</strong><small>Gerir catálogo e estado</small></span></Link>
            <Link className="dashQuickAction" href="/conta/assistente"><span className="dashQuickIcon"><Sparkles /></span><span><strong>Assistente IA</strong><small>Ajuda para gerir o negócio</small></span></Link>
            <Link className="dashQuickAction" href="/conta/afiliados"><span className="dashQuickIcon"><Users /></span><span><strong>Afiliados</strong><small>Partilha e acompanha</small></span></Link>
          </div>
        </section>
      </div>

      <section className="dashCard" style={{ marginTop: 18 }}>
        <div className="dashCardHead">
          <div><h2>Compras recentes</h2><p>As tuas encomendas.</p></div>
          <Link className="dashLink" href="/conta/compras">Ver todas <ArrowRight /></Link>
        </div>
        {orders.length === 0 ? (
          <div className="dashEmpty"><ShoppingBag /><p>Ainda não tens compras.</p><Link className="btn btnOutline btnSmall" href="/conta/catalogo">Explorar produtos</Link></div>
        ) : (
          <ul className="orderList">
            {orders.map((order) => (
              <li key={order.id}>
                <Link className="orderRow" href={`/conta/encomendas/${order.id}`}>
                  <div className="orderRowMain">
                    <strong>{order.orderNumber}</strong>
                    <span>{order.itemCount} {order.itemCount === 1 ? "artigo" : "artigos"} · {formatKzMinor(order.totalMinor)}</span>
                  </div>
                  <span className={`orderStatus orderStatus-${order.status.toLowerCase()}`}>{orderStatusLabels[order.status]}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </DashboardShell>
  );
}
